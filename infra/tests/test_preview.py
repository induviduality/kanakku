"""Deployment safety tests without starting containers (Python stdlib only).

Set KANAKKU_TEST_COMPOSE_BIN to a standalone Docker Compose v2.24.4+ binary,
or use a host with Docker Compose installed. Only Compose config is run for real;
container commands are recorded, not executed.
"""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

INFRA = Path(__file__).resolve().parents[1]
SCRIPT = INFRA / "scripts/preview.sh"
COMPOSE = os.environ.get("KANAKKU_TEST_COMPOSE_BIN")


@unittest.skipUnless(COMPOSE or shutil.which("docker"), "Compose CLI required")
class PreviewTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.remote = self.root / "repo"
        self.remote.mkdir()
        self.git("init", "-b", "master")
        self.git("config", "user.email", "test@example.invalid")
        self.git("config", "user.name", "Preview Test")
        for name in ("backend", "frontend"):
            directory = self.remote / name
            directory.mkdir()
            (directory / "Dockerfile").write_text("FROM scratch\n")
        self.git("add", ".")
        self.git("commit", "-m", "Test fixture")
        self.git("branch", "experiment/a")
        self.git("branch", "experiment-a")
        self.state = self.root / "state"
        self.log = self.root / "calls.jsonl"
        self.fail_build = self.root / "fail-build"
        self.config = self.root / "preview.env"
        self.config.write_text("# preview config\n")
        bin_dir = self.root / "bin"
        bin_dir.mkdir()
        wrapper = bin_dir / "docker"
        real = [COMPOSE] if COMPOSE else [shutil.which("docker"), "compose"]
        wrapper.write_text(
            "#!/usr/bin/env python3\n"
            "import json, os, subprocess, sys\n"
            f"with open({str(self.log)!r}, 'a') as f:\n"
            "    f.write(json.dumps({'argv':sys.argv[1:], 'env':dict(os.environ)})+'\\n')\n"
            "args=sys.argv[1:]\n"
            "assert args[:3] == ['--host', 'unix:///var/run/docker.sock', 'compose']\n"
            f"if 'build' in args and os.path.exists({str(self.fail_build)!r}): sys.exit(1)\n"
            "if 'config' in args:\n"
            f"    sys.exit(subprocess.call({real!r}+args[3:]))\n"
        )
        wrapper.chmod(0o755)
        self.env = os.environ.copy()
        self.env.update(
            PATH=f"{bin_dir}:{self.env['PATH']}",
            KANAKKU_PREVIEW_DIR=str(self.state),
            KANAKKU_REPO_URL=str(self.remote),
            KANAKKU_PREVIEW_PORT_START="19330",
            KANAKKU_PREVIEW_PORT_END="19349",
            KANAKKU_PREVIEW_BIND="127.0.0.1",
            KANAKKU_PREVIEW_CONFIG=str(self.config),
            DATABASE_URL="postgresql://production.invalid/production",
            COMPOSE_PROJECT_NAME="infra",
            DEV_MODE="true",
        )

    def git(self, *args):
        return subprocess.run(["git", "-C", str(self.remote), *args], check=True,
                              capture_output=True, text=True)

    def run_preview(self, *args, check=True):
        return subprocess.run(["bash", str(SCRIPT), *args], env=self.env, check=check,
                              capture_output=True, text=True)

    def calls(self):
        return [json.loads(line) for line in self.log.read_text().splitlines()]

    def test_fresh_per_branch_and_scoped_cleanup(self):
        self.run_preview("up", "experiment/a")
        self.run_preview("up", "experiment-a")
        projects = sorted(self.state.glob("kanakku-preview-*"))
        self.assertEqual(len(projects), 2)
        envs = [dict(line.split("=", 1) for line in (p / ".env").read_text().splitlines())
                for p in projects]
        self.assertNotEqual(envs[0]["PREVIEW_PORT"], envs[1]["PREVIEW_PORT"])
        self.assertNotEqual(envs[0]["JWT_SECRET"], envs[1]["JWT_SECRET"])
        before = {p.name: (p / ".env").read_text() for p in projects}
        self.run_preview("up", "experiment/a")
        self.run_preview("down", "experiment/a")
        self.assertEqual(before, {p.name: (p / ".env").read_text() for p in projects})
        calls = self.calls()
        for call in calls:
            args = call["argv"]
            self.assertTrue(args[args.index("-p")+1].startswith("kanakku-preview-"))
            self.assertNotIn("DATABASE_URL", call["env"])
            self.assertNotIn("COMPOSE_PROJECT_NAME", call["env"])
            self.assertNotIn("DEV_MODE", call["env"])
        self.assertEqual(sum("down" in c["argv"] and "--volumes" in c["argv"] for c in calls), 4)
        self.assertEqual(sum("run" in c["argv"] and "api" in c["argv"] for c in calls), 3)

    def saved_env(self, branch):
        path = next(p / ".env" for p in self.state.glob("kanakku-preview-*")
                    if (p / "branch").read_text().strip() == branch)
        return path, dict(line.split("=", 1) for line in path.read_text().splitlines())

    def test_config_updates_existing_preview_and_preserves_port(self):
        self.env.pop("KANAKKU_PREVIEW_BIND")
        self.run_preview("up", "experiment/a")
        path, old = self.saved_env("experiment/a")
        self.config.write_text(
            "KANAKKU_PREVIEW_BIND=0.0.0.0\n"
            "KANAKKU_PREVIEW_LAN_HOST=raspberrypi.local\n")
        self.run_preview("up", "experiment/a")
        _, new = self.saved_env("experiment/a")
        self.assertEqual(new["PREVIEW_PORT"], old["PREVIEW_PORT"])
        self.assertEqual(new["JWT_SECRET"], old["JWT_SECRET"])
        self.assertEqual(new["DATABASE_URL"], old["DATABASE_URL"])
        self.assertEqual(new["PREVIEW_BIND"], "0.0.0.0")
        self.assertEqual(new["PUBLIC_BASE_URL"], f"http://raspberrypi.local:{old['PREVIEW_PORT']}")
        self.env["KANAKKU_PREVIEW_BIND"] = "127.0.0.1"
        self.run_preview("up", "experiment/a")
        _, override = self.saved_env("experiment/a")
        self.assertEqual(override["PREVIEW_BIND"], "127.0.0.1")
        self.assertEqual(override["PUBLIC_BASE_URL"], f"http://localhost:{old['PREVIEW_PORT']}")

    def test_failed_build_does_not_apply_new_config(self):
        self.env.pop("KANAKKU_PREVIEW_BIND")
        self.run_preview("up", "experiment/a")
        path, _ = self.saved_env("experiment/a")
        before = path.read_text()
        count_down = sum("down" in c["argv"] for c in self.calls())
        self.config.write_text("KANAKKU_PREVIEW_BIND=0.0.0.0\n")
        self.fail_build.touch()
        self.assertNotEqual(self.run_preview("up", "experiment/a", check=False).returncode, 0)
        self.assertEqual(path.read_text(), before)
        self.assertEqual(sum("down" in c["argv"] for c in self.calls()), count_down)
        self.assertFalse(list(path.parent.glob(".env.next.*")))

    def test_invalid_config_rejected_without_running_and_down_still_works(self):
        self.run_preview("up", "experiment/a")
        before = len(self.calls())
        self.config.write_text("DATABASE_URL=postgresql://production.invalid/production\n")
        self.assertNotEqual(self.run_preview("up", "experiment/a", check=False).returncode, 0)
        self.assertEqual(len(self.calls()), before)
        self.run_preview("down", "experiment/a")

    def test_production_and_shell_metacharacters_rejected(self):
        for branch in ("master", "main", "-evil", "x;touch", "../x"):
            self.assertNotEqual(self.run_preview("up", branch, check=False).returncode, 0)
        self.assertFalse(self.log.exists())


if __name__ == "__main__":
    unittest.main()

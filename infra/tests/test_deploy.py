"""Production wrapper regression tests; uses a fake docker and a local Git remote."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "deploy.sh"


class DeployTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.origin = self.root / "remote"
        self.checkout = self.root / "prod"
        self.origin.mkdir()
        self.git(self.origin, "init", "-b", "master")
        self.git(self.origin, "config", "user.email", "test@example.invalid")
        self.git(self.origin, "config", "user.name", "Deploy Test")
        (self.origin / "infra/scripts").mkdir(parents=True)
        (self.origin / ".gitignore").write_text(".env\n")
        (self.origin / "infra/docker-compose.yml").write_text("services: {}\n")
        (self.origin / "infra/scripts/redeploy.sh").write_text(
            "#!/usr/bin/env bash\nprintf '%s\\n' \"$1\" > \"$HOME/deploy-scope\"\n"
        )
        (self.origin / "version").write_text("1")
        self.git(self.origin, "add", ".")
        self.git(self.origin, "commit", "-m", "Initial")
        self.git(self.root, "clone", str(self.origin), str(self.checkout))
        (self.checkout / "infra/.env").write_text("production-marker=untouched\n")
        (self.origin / "version").write_text("2")
        self.git(self.origin, "commit", "-am", "Latest")
        bin_dir = self.root / "bin"
        bin_dir.mkdir()
        docker = bin_dir / "docker"
        docker.write_text(
            '#!/usr/bin/env bash\n'
            'printf "%s\\n" "$*" >> "$HOME/docker-commands"\n'
            'if [[ "$*" == *"ps -q"* || "$*" == *"ps -a -q"* ]]; then echo container-id; fi\n'
            'exit 0\n'
        )
        docker.chmod(0o755)
        self.env = dict(os.environ, HOME=str(self.root),
                        PATH=f"{bin_dir}:{os.environ['PATH']}",
                        KANAKKU_PROD_DIR=str(self.checkout), XDG_STATE_HOME=str(self.root / "state"))

    def git(self, repo, *args):
        return subprocess.run(["git", "-C", str(repo), *args], check=True,
                              capture_output=True, text=True)

    def deploy(self, scope="all", check=True, operation="production"):
        return subprocess.run(["bash", str(SCRIPT), operation, scope],
                              env=self.env, check=check, capture_output=True, text=True)

    def test_explicit_fast_forward_preserves_env(self):
        self.deploy("frontend")
        self.assertEqual((self.checkout / "version").read_text(), "2")
        self.assertEqual((self.checkout / "infra/.env").read_text(), "production-marker=untouched\n")
        self.assertEqual((self.root / "deploy-scope").read_text().strip(), "frontend")

    def test_dirty_or_wrong_branch_refused(self):
        (self.checkout / "version").write_text("local edits")
        self.assertNotEqual(self.deploy(check=False).returncode, 0)
        self.assertFalse((self.root / "deploy-scope").exists())
        self.git(self.checkout, "restore", "version")
        self.git(self.checkout, "switch", "-c", "other")
        self.assertNotEqual(self.deploy(check=False).returncode, 0)
        self.assertFalse((self.root / "deploy-scope").exists())

    def test_status_and_down_scope_do_not_fetch_or_remove_volumes(self):
        self.deploy("all", operation="production-status")
        self.deploy("api", operation="production-down")
        self.deploy("frontend", operation="production-down")
        self.deploy("all", operation="production-down")
        commands = (self.root / "docker-commands").read_text().splitlines()
        self.assertTrue(any(line.endswith(" ps -a") for line in commands))
        self.assertTrue(any(line.endswith(" stop api worker") for line in commands))
        self.assertTrue(any(line.endswith(" stop frontend") for line in commands))
        self.assertTrue(any(line.endswith(" stop") for line in commands))
        self.assertFalse(any(" down" in line or " --volumes" in line for line in commands))
        self.assertEqual((self.checkout / "version").read_text(), "1")
        self.assertFalse((self.root / "deploy-scope").exists())

    def test_up_starts_existing_services_without_fetch(self):
        self.deploy("all", operation="production-up")
        self.assertTrue(any(line.endswith(" start") for line in
                            (self.root / "docker-commands").read_text().splitlines()))
        self.assertEqual((self.checkout / "version").read_text(), "1")

    def test_redeploy_api_invokes_existing_backend_scope(self):
        self.deploy("api", operation="production-redeploy")
        self.assertEqual((self.root / "deploy-scope").read_text().strip(), "backend")
        self.assertEqual((self.checkout / "version").read_text(), "2")


if __name__ == "__main__":
    unittest.main()

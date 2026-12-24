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
            'if [[ "$*" == *"ps -q"* ]]; then echo container-id; fi\n'
            'exit 0\n'
        )
        docker.chmod(0o755)
        self.env = dict(os.environ, HOME=str(self.root),
                        PATH=f"{bin_dir}:{os.environ['PATH']}",
                        KANAKKU_PROD_DIR=str(self.checkout), XDG_STATE_HOME=str(self.root / "state"))

    def git(self, repo, *args):
        return subprocess.run(["git", "-C", str(repo), *args], check=True,
                              capture_output=True, text=True)

    def deploy(self, scope="all", check=True):
        return subprocess.run(["bash", str(SCRIPT), "production", scope],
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


if __name__ == "__main__":
    unittest.main()

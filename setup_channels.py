"""구글 클라우드 셸에서 이 게임 전용 프로젝트에 채널을 설정하고 배포한다."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

PROJECT = "acorn-village-tycoon-9807"
CONSOLE = f"https://console.firebase.google.com/project/{PROJECT}"
AUTH = f"https://identitytoolkit.googleapis.com/admin/v2/projects/{PROJECT}/config"
DATABASE = f"https://firebasedatabase.googleapis.com/v1beta/projects/{PROJECT}/locations"
PROJECT_INFO = f"https://firebase.googleapis.com/v1beta1/projects/{PROJECT}"
CLI = ["firebase"] if shutil.which("firebase") else ["npx", "--yes", "firebase-tools@16.0.1"]


def request(url, method="GET", payload=None):
    headers = {"Authorization": "Bearer " + subprocess.check_output(
        ["gcloud", "auth", "print-access-token"], text=True).strip(),
        "Content-Type": "application/json"}
    if url.startswith(AUTH):
        headers["x-goog-user-project"] = PROJECT
    data = json.dumps(payload).encode() if payload is not None else None
    with urlopen(Request(url, data, headers, method=method), timeout=30) as response:
        return json.load(response)


def check_rules(rules):
    # 다른 앱의 규칙은 덮어쓰지 않는다. 기존 게임 규칙과 잠금 모드만 허용한다.
    expected = json.loads(Path("database.rules.json").read_text())["rules"]
    if rules == expected or (isinstance(rules, dict) and
                            set(rules) <= {".read", ".write"} and
                            all(value in (False, "false") for value in rules.values())):
        return
    raise SystemExit("기존 데이터베이스 규칙을 보호하기 위해 중단했어요. 규칙을 먼저 확인하세요.")


def configure():
    print("게임 프로젝트에 익명 로그인과 실시간 데이터베이스를 준비합니다.", flush=True)
    subprocess.run(["gcloud", "services", "enable", "identitytoolkit.googleapis.com",
                    "firebasedatabase.googleapis.com", "--project", PROJECT], check=True)
    try:
        if not request(AUTH).get("signIn", {}).get("anonymous", {}).get("enabled"):
            request(AUTH + "?updateMask=signIn.anonymous.enabled", "PATCH",
                    {"signIn": {"anonymous": {"enabled": True}}})
    except HTTPError as error:
        raise SystemExit(f"익명 로그인을 켠 뒤 다시 실행하세요. (HTTP {error.code})\n"
                         f"{CONSOLE}/authentication/providers") from None
    try:
        current = request(PROJECT_INFO).get("resources", {}).get("realtimeDatabaseInstance")
        if current:
            info = request(f"{DATABASE}/-/instances/{current}")
        else:
            print("싱가포르에 기본 데이터베이스를 만듭니다.", flush=True)
            info = request(f"{DATABASE}/asia-southeast1/instances?databaseId={PROJECT}-default-rtdb",
                           "POST", {"type": "DEFAULT_DATABASE"})
            time.sleep(5)
        url = info["databaseUrl"].rstrip("/")
        parsed = urlsplit(url)
        if parsed.scheme != "https" or not parsed.hostname.endswith((".firebaseio.com", ".firebasedatabase.app")):
            raise SystemExit("데이터베이스 주소를 확인하세요.")
        check_rules(request(url + "/.settings/rules.json").get("rules"))
    except HTTPError as error:
        raise SystemExit(f"기본 데이터베이스를 확인하세요. 처음 만들 때는 잠금 모드를 선택하세요. (HTTP {error.code})\n"
                         f"{CONSOLE}/database") from None


def main():
    os.chdir(Path(__file__).resolve().parent)
    if not shutil.which("gcloud"):
        raise SystemExit("구글 클라우드 셸에서 실행하세요.")
    if any(os.environ.get(k) for k in ("FIREBASE_DATABASE_EMULATOR_HOST","FIREBASE_AUTH_EMULATOR_HOST")):
        raise SystemExit("에뮬레이터 연결을 해제한 후 실행하세요.")
    configure()
    check = [*CLI, "hosting:sites:list", "--project", PROJECT, "--non-interactive"]
    if subprocess.run(check, stdout=subprocess.DEVNULL).returncode:
        print("새 인증 링크를 열고 터미널의 인증 코드 입력란에만 코드를 붙여 넣으세요.")
        subprocess.run([*CLI, "login", "--no-localhost", "--reauth"], check=True)
        subprocess.run(check, check=True)
    subprocess.run([*CLI, "deploy", "--only", "database,hosting", "--project", PROJECT,
                    "--non-interactive"], check=True)
    site = f"https://{PROJECT}.web.app"
    with urlopen(site + "/__/firebase/init.json", timeout=20) as response:
        if not json.load(response).get("databaseURL"):
            raise SystemExit("호스팅의 데이터베이스 주소가 아직 비어 있어요. 잠시 뒤 설정을 확인하세요.")
    print("게임 주소", site)


if __name__ == "__main__":
    main()

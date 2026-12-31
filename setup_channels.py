"""구글 클라우드 셸에서 이 게임 전용 프로젝트에 구글 로그인과 채널을 설정하고 배포한다."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import time
import tempfile
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

PROJECT = "acorn-village-tycoon-9807"
CONSOLE = f"https://console.firebase.google.com/project/{PROJECT}"
AUTH = f"https://identitytoolkit.googleapis.com/admin/v2/projects/{PROJECT}/defaultSupportedIdpConfigs/google.com"
DATABASE = f"https://firebasedatabase.googleapis.com/v1beta/projects/{PROJECT}/locations"
PROJECT_INFO = f"https://firebase.googleapis.com/v1beta1/projects/{PROJECT}"
CLI = ["firebase"] if shutil.which("firebase") else ["npx", "--yes", "firebase-tools@16.0.1"]


def request(url, method="GET", payload=None):
    headers = {"Authorization": "Bearer " + subprocess.check_output(
        ["gcloud", "auth", "print-access-token"], text=True).strip(),
        "Content-Type": "application/json"}
    if urlsplit(url).hostname.endswith(".googleapis.com"):
        headers["x-goog-user-project"] = PROJECT
    data = json.dumps(payload).encode() if payload is not None else None
    with urlopen(Request(url, data, headers, method=method), timeout=30) as response:
        return json.load(response)


def check_rules(rules):
    # 다른 앱의 규칙은 덮어쓰지 않는다. 기존 게임 규칙과 잠금 모드만 허용한다.
    expected = json.loads(Path("database.rules.json").read_text())["rules"]
    # 0da96de 및 그 이전 세 버전의 게임 전용 규칙 전체를 비교한다.
    known = {
        "6d8d22e38277f8b0d812870abc09a60d8c2a3de852d57b2a6b4549d90387bd45",  # 인원별 협동 보너스 추가 전
        "38f021f5490793f82ed1f6d3512b3e4b4ff299293b93879f6319e250436f6383",  # 업적 추가 전
        "9416c46ded43fecf8f61219b81505fa0483bc1f376d8f284e9b553f635077001",  # 운영자 화면 추가 전
        "edde429bc2f1901409f3a093a023bb76323e9ac973d2d7b9382a7b68caad0900",  # 콘솔 수정 칸 추가 전
        "5ef011659d8271071fd469d8386671b294c89f2af39fb01cbd6d036cf8190659",  # 친구 기능 추가 전
        "cac75ef41b2f1fd06a452594ae1a842097a5ebad8bbd81eff6e23e5215961b48",  # 진행 중 재입장 허용 전
        "2247257ef1d2c7e4ddf5a29b140a9b32cb03a6fdc8b2382d513b340fcb6a2398",  # 대기실 추가 전
        "97fa7884a2da1ced55570d8f6fce53fdcc8c576de70102f3cdd4e6276f952c15",  # 수정 던전의 개인 보상 추가 전
        "ccd274feadf73a29b461322bd8bb61f361fae5ca934cc0acf7bad438b286e83e",
        "146a17e092733a656ab7786634c680a48fa532288c82903116a9ae58bb318f22",
        "a442d98aae591c251f629648a905921b018aa3909e4db5b307b8aa77fd668efc",
        "5d7bcbbb16dbe251621dc858f4c01b31f3f8d8e3c263dd2008eb502eec9b9107",
        "1048452a043bb9fc53108f4dc4a90c514ab3b7c8b84c4f9e794c8226a4c9e90a",  # 한 판에 끝내는 보스전으로 바꾸기 전
        "b242db7c745db2ddd0536aebcb7d8cfc5e14dbc5aff36c3be2fc370a43fa5f89",  # 실시간 채팅 추가 전
    }
    encoded = json.dumps(rules, sort_keys=True, separators=(",", ":")).encode()
    if rules == expected or hashlib.sha256(encoded).hexdigest() in known or (isinstance(rules, dict) and
                            set(rules) <= {".read", ".write"} and
                            all(value in (False, "false") for value in rules.values())):
        return
    raise SystemExit("기존 데이터베이스 규칙을 보호하기 위해 중단했어요. 규칙을 먼저 확인하세요.")


def configure_google():
    """기존 OAuth 설정은 유지하고 처음 설정할 때만 지원 주소를 확인한다."""
    link = f"{CONSOLE}/authentication/providers"
    try:
        if request(AUTH).get("enabled"):
            print("기존 구글 로그인 설정을 사용합니다.")
            return
    except HTTPError as error:
        if error.code not in (400, 404):
            raise SystemExit(f"구글 로그인 설정을 확인하세요. (HTTP {error.code})\n{link}") from None
    account = subprocess.check_output(["gcloud", "config", "get-value", "account"], text=True).strip()
    if "@" not in account or account.endswith(".gserviceaccount.com"):
        raise SystemExit(f"구글 로그인 제공업체를 켜고 지원 이메일을 선택한 뒤 다시 실행하세요.\n{link}")
    print("구글 로그인 동의 화면에 사용자 지원 이메일이 표시될 수 있어요.")
    if input(f"{account} 주소를 사용하려면 y를 입력하세요. ").lower().strip() != "y":
        raise SystemExit(f"원하는 지원 이메일을 선택한 뒤 다시 실행하세요.\n{link}")
    # 깃 저장소에 계정 주소가 남지 않도록 임시 설정을 사용한다.
    config = {"auth": {"providers": {"googleSignIn": {
        "oAuthBrandDisplayName": "Acorn Village Tycoon",
        "supportEmail": account,
        "authorizedRedirectUris": [
            f"https://{PROJECT}.firebaseapp.com/__/auth/handler",
            f"https://{PROJECT}.web.app/__/auth/handler",
        ],
    }}}}
    with tempfile.NamedTemporaryFile(mode="w", dir=".", prefix=".account-", suffix=".json") as tmp:
        json.dump(config, tmp)
        tmp.flush()
        command = ["npx", "--yes", "firebase-tools@16.0.1", "deploy", "--only", "auth",
                   "--config", tmp.name, "--project", PROJECT, "--non-interactive"]
        if subprocess.run(command).returncode:
            raise SystemExit(f"콘솔에서 구글 로그인을 켠 뒤 다시 실행하세요.\n{link}")
    try:
        if request(AUTH).get("enabled"):
            return
    except HTTPError:
        pass
    raise SystemExit(f"구글 로그인 활성화를 확인한 뒤 다시 실행하세요.\n{link}")


def configure():
    print("게임 프로젝트에 구글 로그인과 실시간 데이터베이스를 준비합니다.", flush=True)
    subprocess.run(["gcloud", "services", "enable", "identitytoolkit.googleapis.com",
                    "firebasedatabase.googleapis.com", "--project", PROJECT], check=True)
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
    os.environ["GOOGLE_CLOUD_QUOTA_PROJECT"] = PROJECT
    check = [*CLI, "hosting:sites:list", "--project", PROJECT, "--non-interactive"]
    if subprocess.run(check, stdout=subprocess.DEVNULL).returncode:
        print("새 인증 링크를 열고 터미널의 인증 코드 입력란에만 코드를 붙여 넣으세요.")
        subprocess.run([*CLI, "login", "--no-localhost", "--reauth"], check=True)
        subprocess.run(check, check=True)
    configure()
    configure_google()
    subprocess.run([*CLI, "deploy", "--only", "database,hosting", "--project", PROJECT,
                    "--non-interactive"], check=True)
    site = f"https://{PROJECT}.web.app"
    with urlopen(site + "/__/firebase/init.json", timeout=20) as response:
        if not json.load(response).get("databaseURL"):
            raise SystemExit("호스팅의 데이터베이스 주소가 아직 비어 있어요. 잠시 뒤 설정을 확인하세요.")
    print("게임 주소", site)


if __name__ == "__main__":
    main()

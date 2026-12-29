# Acorn Village Tycoon

도토리를 수확하고 쿠키를 구워 손님을 맞이하는 마을 경영 게임입니다.
농장에서 나무를 키우고 마을에서 직원과 상점을 관리하세요.
직판장 옆에 꽃밭을 두면 마을의 매력이 올라갑니다.

## 실행 방법

저장소 최상위 폴더에서 아래 명령을 실행하세요.

```sh
python3 -m http.server 8000 --directory public
```

브라우저에서 http://localhost:8000 을 열면 바로 시작합니다.
게임은 브라우저에 기록을 저장하므로 다른 기기나 주소로 옮기면 기록이 자동으로 이어지지 않습니다.

## 파이어베이스 호스팅

[구글 클라우드 셸에서 열기](https://shell.cloud.google.com/cloudshell/editor?cloudshell_git_repo=https%3A%2F%2Fgithub.com%2Fhooni9807%2Facorn-village-tycoon.git&cloudshell_open_in_editor=README.md)

터미널에서 아래 명령을 실행하고 구글 계정 사용을 승인하세요.
처음 실행할 때 새 프로젝트를 만들고 게임 파일만 호스팅에 올립니다.
같은 폴더에서 다시 실행하면 호스팅만 갱신합니다.

```sh
bash deploy.sh
```

글꼴은 동글을 사용했습니다. 이용 조건은 public/OFL.txt에서 확인할 수 있습니다.

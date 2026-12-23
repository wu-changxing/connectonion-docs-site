---
title: "SSH로 내 서버에 AI 에이전트 배포하기 | ConnectOnion"
description: "co deploy --to로 AI 에이전트를 내 서버에 배포하세요. SSH만 있으면 되고 Docker는 필요 없습니다. Docker, Google Cloud Run, AWS로 직접 호스팅할 수도 있습니다."
heading: "배포"
lead: "SSH로 AI 에이전트를 내 서버에 배포하거나 Docker, Google Cloud, AWS로 직접 호스팅하세요."
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**ConnectOnion Cloud는 2026년 12월 21일에 종료되었습니다.** `--to` 없이 `co deploy`를 실행하는 방식은 더 이상 동작하지 않습니다. 아래 방법대로 직접 소유한 서버에 배포하세요. 저희가 에이전트를 대신 호스팅해 주기를 원하신다면 [OpenOnion에 문의](https://openonion.ai)하세요.

## SSH로 내 서버에 배포하기

이미 `ssh`로 접속할 수 있는 머신이 필요합니다. 한 번 등록하고 확인한 다음, 프로젝트 폴더에서 배포하세요.

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- 첫 배포 때 Python, 가상 환경, systemd 서비스를 설정합니다. Docker는 쓰지 않습니다.
- 이후 배포에서는 에이전트의 키, 주소, 로그, eval이 그대로 유지됩니다.
- 직접 등록한 머신에는 저희가 HTTPS 호스트 이름을 제공하지 않습니다. 필요하면 본인 도메인을 설정하세요.

프로젝트에는 `co create`가 만들어 주는 `.co/host.yaml`과 `host()`를 호출하는 진입점이 필요합니다. 모든 옵션은 [co server 가이드](/cli/server)를 참고하세요.

## 아직 서버가 없다면 새로 만드세요

`co server new`는 크레딧으로 비용을 내는 전용 머신을 만들고 자동으로 등록해 줍니다. 기본 리전은 시드니입니다.

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

리전 ID: `australia-southeast1`(시드니), `australia-southeast2`(멜버른), `asia-southeast1`(싱가포르), `us-central1`(아이오와), `us-west1`(오리건). 할당량이나 용량 문제로 생성되지 않을 수도 있습니다.

직접 호스팅하는 방법

- [VPS / 베어메탈 Python + host() →](#self-host-with-host)
- [Docker / 컨테이너 모든 Docker 호스트 →](#docker-deployment)
- [Google Cloud의 Cloud Run →](#deploy-to-google-cloud-run)
- [AWS EC2 또는 ECS →](#deploy-to-aws)

## host()로 직접 호스팅하기

`host()`를 사용해 자체 인프라에 배포하세요.

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### uvicorn/gunicorn으로 실행하기

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

전체 API 레퍼런스는 [host() 문서](/host)를 참고하세요.

## Docker 배포

가장 간단한 배포 방법입니다. Docker가 돌아가는 곳이면 어디서나 동작합니다.

### 1. 에이전트 만들기

```python
# agent.py
from connectonion import Agent, host

def search(query: str) -> str:
    """Search for information."""
    return f"Results for: {query}"

agent = Agent(
    name="my-agent",
    tools=[search],
    system_prompt="You are a helpful assistant."
)

# Host the agent
host(agent)
```

### 2. Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy agent code
COPY agent.py .

# Run the agent
CMD ["python", "agent.py"]
```

### 3. 빌드하고 실행하기

```bash
# Build the image
docker build -t my-agent .

# Run with API key
docker run -d \
  -e OPENAI_API_KEY=$OPENAI_API_KEY \
  --name my-agent \
  my-agent
```

```text
Building image...
Successfully built a1b2c3d4e5f6
Successfully tagged my-agent:latest

Container started: my-agent
Agent serving at: 0x3d4017c3e843895a...
```

## Google Cloud Run에 배포하기

자동으로 확장되는 서버리스 배포입니다.

### 1. 빌드해서 Container Registry에 푸시하기

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. Cloud Run에 배포하기

```bash
gcloud run deploy my-agent \
  --image gcr.io/YOUR_PROJECT_ID/my-agent \
  --platform managed \
  --region us-central1 \
  --set-env-vars "OPENAI_API_KEY=sk-..." \
  --allow-unauthenticated
```

```text
Deploying container to Cloud Run service [my-agent]...
Done.

Service URL: https://my-agent-abc123-uc.a.run.app
Agent address: 0x3d4017c3e843895a92b70aa74d1b7ebc...
```

### 보안 참고 사항

프로덕션에서는 API 키를 환경 변수 대신 `Secret Manager`에 보관하세요.

## AWS에 배포하기

필요에 따라 여러 방법을 고를 수 있습니다.

### EC2 / Lightsail

간단한 VPS 배포입니다. 항상 켜져 있는 에이전트에 적합합니다.

- 환경을 완전히 제어
- 예측 가능한 요금
- 간편한 SSH 접속

### ECS / Fargate

컨테이너 오케스트레이션입니다. 확장에 적합합니다.

- 자동 확장 내장
- 부하 분산
- 롤링 배포

### EC2 빠른 배포

```bash
# SSH to your EC2 instance
ssh -i your-key.pem ubuntu@your-instance-ip

# Install dependencies
sudo apt update && sudo apt install -y python3-pip docker.io

# Clone and run
git clone https://github.com/your/agent-repo.git
cd agent-repo
docker build -t my-agent .
docker run -d -e OPENAI_API_KEY=$OPENAI_API_KEY my-agent
```

## 환경 변수

환경에 맞게 에이전트를 설정하세요.

| 변수 | 설명 | 필수 여부 |
| --- | --- | --- |
| OPENAI_API_KEY | GPT 모델용 OpenAI API 키 | 필수* |
| ANTHROPIC_API_KEY | Claude용 Anthropic API 키 | 선택 |
| GOOGLE_API_KEY | Gemini용 Google API 키 | 선택 |
| RELAY_URL | 사용자 지정 릴레이 서버 URL | 선택 |
| LOG_LEVEL | 로그 상세 수준(DEBUG, INFO, WARN) | 선택 |

* 또는 `co auth`로 ConnectOnion 관리형 키를 쓰세요. API 키가 필요 없습니다!

## 권장 사항

### 보안

- API 키는 시크릿 매니저에 보관하세요
- `.co/`나 `.env`를 절대 커밋하지 마세요
- 컨테이너는 root가 아닌 사용자로 실행하세요
- 모든 엔드포인트에 HTTPS를 적용하세요

### 안정성

- 컨테이너에 상태 확인(health check)을 추가하세요
- 자동 재시작을 설정하세요
- 로깅과 모니터링을 설정하세요
- 키는 영구 볼륨에 저장하세요

## 배포할 준비가 되셨나요?

에이전트는 프로덕션에 나갈 준비가 되었습니다. 이제 배포하세요!

[host() 레퍼런스](/host) [에이전트에 연결하기](/connect)

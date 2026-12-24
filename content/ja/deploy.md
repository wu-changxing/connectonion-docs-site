---
title: "AI エージェントを SSH で自分のサーバーにデプロイ | ConnectOnion"
description: "co deploy --to を使って、AI エージェントを自分のサーバーに SSH でデプロイします。Docker は不要です。Docker、Google Cloud Run、AWS でのセルフホストも説明します。"
heading: "デプロイ"
lead: "AI エージェントを SSH で自分のサーバーにデプロイするか、Docker、Google Cloud、AWS でセルフホストします。"
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**ConnectOnion Cloud は 2026 年 12 月 21 日に終了しました。** `--to` を付けない `co deploy` は、もう動きません。以下の手順で、自分のサーバーにデプロイしてください。エージェントのホスティングを任せたい場合は、[OpenOnion にお問い合わせください](https://openonion.ai)。

## SSH で自分のサーバーにデプロイする

すでに `ssh` で接続できるマシンが必要です。一度登録して確認したら、プロジェクトのフォルダからデプロイします。

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- 初回のデプロイで、Python、仮想環境、systemd サービスがセットアップされます。Docker は使いません。
- 2 回目以降のデプロイでも、エージェントの鍵、アドレス、ログ、評価はそのまま残ります。
- 自分で登録したマシンには、当社から HTTPS のホスト名は割り当てられません。必要なら自分のドメインを設定してください。

プロジェクトには、`co create` が作成する `.co/host.yaml` と、`host()` を呼び出すエントリーポイントが必要です。すべてのオプションは [co server のガイド](/cli/server)をご覧ください。

## サーバーがない場合：新しく作成する

`co server new` を実行すると、クレジットを使って専用のマシンが作成され、登録まで行われます。デフォルトのリージョンはシドニーです。

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

リージョン ID：`australia-southeast1`（シドニー）、`australia-southeast2`（メルボルン）、`asia-southeast1`（シンガポール）、`us-central1`（アイオワ）、`us-west1`（オレゴン）。割り当てや空き容量の都合で、作成できないこともあります。

セルフホストの方法

- [VPS / ベアメタル Python + host() →](#self-host-with-host)
- [Docker / コンテナ Docker が動くホストならどこでも →](#docker-deployment)
- [Google Cloud Cloud Run →](#deploy-to-google-cloud-run)
- [AWS EC2 または ECS →](#deploy-to-aws)

## host() でセルフホストする

`host()` を使って、自分のインフラにデプロイします。

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### uvicorn/gunicorn で動かす

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

API の詳細は [host() のドキュメント](/host)をご覧ください。

## Docker でデプロイする

最も簡単なデプロイ方法です。Docker が動く環境ならどこでも使えます。

### 1. エージェントを作る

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

### 3. ビルドと実行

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

## Google Cloud Run にデプロイする

自動でスケールするサーバーレスのデプロイです。

### 1. ビルドして Container Registry にプッシュする

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. Cloud Run にデプロイする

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

### セキュリティ上の注意

本番環境の API キーには、環境変数ではなく `Secret Manager` を使ってください。

## AWS にデプロイする

必要に応じて選べる方法がいくつかあります。

### EC2 / Lightsail

シンプルな VPS へのデプロイです。常時稼働のエージェントに向いています。

- 環境を完全に制御できる
- 料金を予測しやすい
- SSH で簡単にアクセスできる

### ECS / Fargate

コンテナのオーケストレーションです。スケールさせたいときに向いています。

- オートスケーリングを標準で備える
- 負荷分散
- ローリングデプロイ

### EC2 へのクイックデプロイ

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

## 環境変数

環境に合わせてエージェントを設定します。

| 変数 | 説明 | 必須 |
| --- | --- | --- |
| OPENAI_API_KEY | GPT モデル用の OpenAI API キー | はい* |
| ANTHROPIC_API_KEY | Claude 用の Anthropic API キー | 任意 |
| GOOGLE_API_KEY | Gemini 用の Google API キー | 任意 |
| RELAY_URL | 独自のリレーサーバーの URL | 任意 |
| LOG_LEVEL | ログの詳しさ（DEBUG、INFO、WARN） | 任意 |

* `co auth` で ConnectOnion のマネージドキーを使うこともできます。その場合、API キーは不要です。

## ベストプラクティス

### セキュリティ

- API キーにはシークレットマネージャーを使う
- `.co/` や `.env` を絶対にコミットしない
- コンテナでは root 以外のユーザーを使う
- すべてのエンドポイントで HTTPS を有効にする

### 信頼性

- コンテナにヘルスチェックを追加する
- 自動再起動を設定する
- ログと監視を設定する
- 鍵の保存には永続ボリュームを使う

## デプロイの準備はできましたか？

エージェントは本番環境で使えます。さっそく公開しましょう。

[host() リファレンス](/host) [エージェントに接続する](/connect)

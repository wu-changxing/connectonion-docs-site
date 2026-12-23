---
title: "通过 SSH 把 AI 智能体部署到自己的服务器 | ConnectOnion"
description: "用 co deploy --to 通过 SSH 把 AI 智能体部署到你自己的服务器，不需要 Docker。也可以用 Docker、Google Cloud Run 或 AWS 自行托管。"
heading: "部署"
lead: "通过 SSH 把 AI 智能体部署到自己的服务器，或用 Docker、Google Cloud、AWS 自行托管。"
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**ConnectOnion Cloud 已于 2026 年 12 月 21 日停止服务**。不带 `--to` 运行 `co deploy` 已经不能用了。请按下面的方法部署到你自己的服务器。如果需要我们替你托管智能体，请[联系 OpenOnion](https://openonion.ai)。

## 通过 SSH 部署到自己的服务器

你需要一台已经能用 `ssh` 连上的机器。先登记一次，检查一下，然后在项目文件夹里部署：

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- 第一次部署会装好 Python、虚拟环境和 systemd 服务，不涉及 Docker。
- 之后的部署会保留智能体的密钥、地址、日志和评测记录。
- 自己登记的机器不会从我们这里得到 HTTPS 主机名；需要的话，请自己设置域名。

项目里需要有 `.co/host.yaml`（`co create` 会替你写好），以及一个调用 `host()` 的入口文件。全部选项见 [co server 指南](/cli/server)。

## 还没有服务器？让 co 建一台

`co server new` 会创建一台专用机器，费用从你的额度里扣，并替你登记好。默认区域是悉尼。

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

区域 ID：`australia-southeast1`（悉尼）、`australia-southeast2`（墨尔本）、`asia-southeast1`（新加坡）、`us-central1`（艾奥瓦）和 `us-west1`（俄勒冈）。配额或容量不足时，仍然可能创建失败。

自行托管的方式

- [VPS / 裸机：Python + host() →](#self-host-with-host)
- [Docker / 容器：任何 Docker 主机 →](#docker-deployment)
- [Google Cloud：Cloud Run →](#deploy-to-google-cloud-run)
- [AWS：EC2 或 ECS →](#deploy-to-aws)

## 用 host() 自行托管

用 `host()` 部署到你自己的基础设施：

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### 用 uvicorn/gunicorn 运行

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

完整的 API 参考见 [host() 文档](/host)。

## Docker 部署

最简单的部署方式，能运行 Docker 的地方都可以用：

### 1. 创建智能体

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

### 3. 构建并运行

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

## 部署到 Google Cloud Run

无服务器部署，自动扩缩容：

### 1. 构建并推送到 Container Registry

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. 部署到 Cloud Run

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

### 安全提示

生产环境里，API key 请用 `Secret Manager` 保存，不要放在环境变量里。

## 部署到 AWS

根据需要有几种选择：

### EC2 / Lightsail

简单的 VPS 部署，最适合一直在线的智能体。

- 完全掌控环境
- 价格可预期
- SSH 访问方便

### ECS / Fargate

容器编排，最适合需要扩展的场景。

- 自带自动扩缩容
- 负载均衡
- 滚动部署

### EC2 快速部署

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

## 环境变量

为不同环境配置智能体：

| 变量 | 说明 | 是否必需 |
| --- | --- | --- |
| OPENAI_API_KEY | GPT 模型用的 OpenAI API key | 是* |
| ANTHROPIC_API_KEY | Claude 用的 Anthropic API key | 可选 |
| GOOGLE_API_KEY | Gemini 用的 Google API key | 可选 |
| RELAY_URL | 自定义中继服务器的 URL | 可选 |
| LOG_LEVEL | 日志详细程度（DEBUG、INFO、WARN） | 可选 |

* 也可以用 `co auth` 使用 ConnectOnion 托管的 key，不需要任何 API key！

## 最佳实践

### 安全

- 用密钥管理服务保存 API key
- 绝不要提交 `.co/` 或 `.env`
- 容器使用非 root 用户
- 所有接口都启用 HTTPS

### 可靠性

- 给容器加上健康检查
- 设置自动重启
- 配置日志和监控
- 用持久卷保存密钥

## 准备好部署了吗？

你的智能体已经可以上生产了，发布吧！

[host() 参考](/host) [连接智能体](/connect)

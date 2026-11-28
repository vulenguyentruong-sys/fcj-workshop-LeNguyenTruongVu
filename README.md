# AWS First Cloud AI Journey — Internship Report & MediMind Clinical AI Workshop

Interactive bilingual (**Vietnamese / English**) internship report and hands-on AWS deployment workshop for **MediMind Clinical AI**, built as a static GitHub Pages Single-Page Application backed by repository Markdown (`content/`) and JSON metadata (`static/report-data.json`).

- **Live Report Portal (GitHub Pages):** https://vulenguyentruong-sys.github.io/fcj-workshop-LeNguyenTruongVu/ · [Workshop Section](https://vulenguyentruong-sys.github.io/fcj-workshop-LeNguyenTruongVu/#/workshop)
- **Live Workshop Application (HTTPS / CloudFront + WAF):** https://d2typ9pphzk4as.cloudfront.net
- **End-to-End Live Demo Video (YouTube):** https://www.youtube.com/watch?v=vF3kyvuShqo
- **MediMind Clinical AI Source Repository (`main`):** https://github.com/MediMind-Clinical-AI/chatbot_medical
- **Official AWS Pricing Calculator Estimate (13 Services · $228.76/mo):** [Open Estimate](https://calculator.aws/#/estimate?id=ec26a26022ee93e0eb9785a0048f4dca71eb6fb3) · [Official PDF](static/docs/medimind-aws-pricing-calculator.pdf)

---

## Student & Internship Information

| Field | Details |
| :--- | :--- |
| **Full Name** | Lê Nguyễn Trường Vũ |
| **University & Major** | FPT University — Artificial Intelligence |
| **Class** | `FCAJ-FPT-SEASON04` |
| **Internship Company** | Amazon Web Services Viet Nam Company Limited |
| **Program / Role** | Workforce Bootcamp — First Cloud AI Journey (FCAJ) |
| **Internship Duration** | 14/09/2026 – 14/12/2026 (12 Weeks) |
| **Contact** | `vulenguyentruong@gmail.com` · `0375750107` |

---

## Repository Structure

```text
.
├── .github/workflows/
│   └── pages.yml             # Automated verification & GitHub Pages deployment
├── checks/
│   └── verify-report.mjs     # Zero-dependency integrity & image-link check
├── content/                  # Bilingual Markdown source (EN: _index.md | VI: _index.vi.md)
│   ├── 1-Worklog/            # 12-week engineering & AWS lab journal (1.1 – 1.12)
│   ├── 2-Proposal/           # MediMind Clinical AI AWS Proposal, architecture, FinOps & 7-risk plan
│   ├── 3-BlogsPosted/        # 3 AWS technical blogs published on AWS Study Group
│   ├── 4-EventParticipated/  # 6 AWS community & career events attended (4.1 – 4.6)
│   ├── 5-Workshop/           # 8-chapter Hands-on AWS Workshop (5.1 – 5.8)
│   ├── 6-Self-evaluation/    # 12-criteria competency self-assessment & growth plan
│   └── 7-Feedback/           # Internship reflections & program feedback
├── static/                   # SPA runtime, styling, PDF & local screenshots/photos
│   ├── css/fcaj-port.css
│   ├── docs/medimind-aws-pricing-calculator.pdf
│   ├── images/
│   │   ├── avatar.png
│   │   ├── 2-Proposal/
│   │   ├── 3-BlogsPosted/
│   │   ├── 4-EventParticipated/
│   │   └── 5-Workshop/
│   ├── fcaj-port.js
│   ├── report-data.json
│   └── report-runtime.js
├── .gitignore
├── .nojekyll
├── 404.html
├── README.md
├── index.html
└── package.json
```

---

## Internship Report Contents (7 Chapters)

| # | Chapter | English | Tiếng Việt |
| :---: | :--- | :--- | :--- |
| **0** | **Student Profile & Report Index** | [Overview](content/_index.md) | [Tổng quan](content/_index.vi.md) |
| **1** | **Worklog (12 Weeks)** | [1-Worklog](content/1-Worklog/_index.md) | [Nhật ký 12 tuần](content/1-Worklog/_index.vi.md) |
| **2** | **Project Proposal (MediMind Clinical AI)** | [2-Proposal](content/2-Proposal/_index.md) | [Bản đề xuất](content/2-Proposal/_index.vi.md) |
| **3** | **Published Technical Blogs (3 Articles)** | [3-BlogsPosted](content/3-BlogsPosted/_index.md) | [Các bài blog đã đăng](content/3-BlogsPosted/_index.vi.md) |
| **4** | **Events Participated (6 Events)** | [4-EventParticipated](content/4-EventParticipated/_index.md) | [Các sự kiện đã tham gia](content/4-EventParticipated/_index.vi.md) |
| **5** | **Hands-on AWS Workshop (8 Chapters)** | [5-Workshop](content/5-Workshop/_index.md) | [Workshop thực hành](content/5-Workshop/_index.vi.md) |
| **6** | **Self-Evaluation (12 Criteria)** | [6-Self-evaluation](content/6-Self-evaluation/_index.md) | [Tự đánh giá](content/6-Self-evaluation/_index.vi.md) |
| **7** | **Sharing & Feedback** | [7-Feedback](content/7-Feedback/_index.md) | [Chia sẻ & Đóng góp ý kiến](content/7-Feedback/_index.vi.md) |

---

## Chapter 5 — Hands-on Workshop: Building & Deploying MediMind Clinical AI on AWS

Step-by-step deployment guide for **MediMind Clinical AI** (5 clinical modules: Safe Triage, Prescription OCR, Hybrid Medical RAG over 364 documents, BMR/TDEE Nutrition over 2,500 Vietnamese dishes, and 2,144-facility Appointment Booking) on an isolated **3-tier Multi-AZ AWS VPC (`10.0.0.0/16`)** in **`ap-southeast-1` (Singapore)**.

![MediMind Clinical AI 3-Tier AWS VPC Architecture](static/images/5-Workshop/5.1-Workshop-overview/medimind-aws-architecture.png)

### Workshop Roadmap (8 Chapters — 7 FCAJ Core + Future Enhancements)

| Chapter | Scope | Status | EN | VI |
| :---: | :--- | :---: | :---: | :---: |
| **5.1** | Workshop Overview, 5 Core Modules, 3-Tier VPC Architecture & Cost Estimation | ✅ Completed | [EN](content/5-Workshop/5.1-Workshop-overview/_index.md) | [VI](content/5-Workshop/5.1-Workshop-overview/_index.vi.md) |
| **5.2** | Prerequisites (Region `ap-southeast-1`, AWS CloudShell, `main` Source & Credentials) | ✅ Completed | [EN](content/5-Workshop/5.2-Prerequisite/_index.md) | [VI](content/5-Workshop/5.2-Prerequisite/_index.vi.md) |
| **5.3** | 3-Tier Multi-AZ AWS Infrastructure (9 steps: 6-Subnet VPC, 2 NAT GWs, SGs, IAM, RDS PostgreSQL 16.16, S3, Secrets Manager, S3 Gateway Endpoint) | ✅ Completed | [EN](content/5-Workshop/5.3-AWS-Infrastructure/_index.md) | [VI](content/5-Workshop/5.3-AWS-Infrastructure/_index.vi.md) |
| **5.4** | Containerization, EFS & Dual-AZ Auto Scaling (9 steps: ECR + CodeBuild, Private EC2, KMS EBS, SSM, ALB, WAF, CloudFront, EFS, ASG 2/2 Healthy) | ✅ Completed | [EN](content/5-Workshop/5.4-Deploy-MediMind/_index.md) | [VI](content/5-Workshop/5.4-Deploy-MediMind/_index.vi.md) |
| **5.5** | CloudWatch Operations, Cost Governance & Live Validation (Log Group, 5 Alarms + SNS, `$20` AWS Budgets, Live `/health` & WAF SQLi `403` verification) | ✅ Completed | [EN](content/5-Workshop/5.5-Operations/_index.md) | [VI](content/5-Workshop/5.5-Operations/_index.vi.md) |
| **5.6** | Clean up AWS Resources (Complete 5-step AWS Console & CLI Teardown Guide) | ✅ Completed | [EN](content/5-Workshop/5.6-Cleanup/_index.md) | [VI](content/5-Workshop/5.6-Cleanup/_index.vi.md) |
| **5.7** | Live Product Proof (Production CloudFront HTTPS, YouTube Demo Video `vF3kyvuShqo`, GitHub Repo & Runtime Screenshots) | ✅ Completed | [EN](content/5-Workshop/5.7-Live-Demo/_index.md) | [VI](content/5-Workshop/5.7-Live-Demo/_index.vi.md) |
| **5.8** | Future Enhancements (User Features, Hybrid OCR Pipeline & AWS Upgrades: ECS Fargate, SQS, Route 53 + ACM, RDS Multi-AZ) | ✅ Completed | [EN](content/5-Workshop/5.8-Future-Enhancements/_index.md) | [VI](content/5-Workshop/5.8-Future-Enhancements/_index.vi.md) |

### Cost Summary (`ap-southeast-1`)

- **Workshop Demo (~40h):** `~$16.86 / month` (actual Nov spend: `$11.57`, controlled under a `$20` AWS Budgets alert)
- **Live Workshop 24/7 Stack (`2 × t3.small` ASG + `2` NAT GW + Single-AZ RDS):** `$207.28 / month`
- **Full Multi-AZ Production (AWS Pricing Calculator):** `$228.76 / month` (`$2,745.12 / year`, `$0` upfront)

---

## Local Verification & Preview

```bash
# Run repository structure, frontmatter JSON, and local image link checks
npm run check

# Preview the interactive SPA locally (or use python -m http.server 8080)
npm run serve
```

# Leapy

A word ladder game: change one letter per leap to turn the start word into the goal word.
Includes Ripple Radar, which shows the fewest leaps left after every move.

Hosting: AWS S3 + CloudFront. CI/CD: GitHub Actions. Built to run within AWS's and GitHub's free offers.

## What's in here

| File | What it does |
| --- | --- |
| `index.html` | The whole game in one static file. This is what gets deployed. |
| `template.html` | The source you edit. `npm run build` turns it into `index.html`. |
| `gen.js`, `build.js` | Build the word lists and `index.html`. |
| `check.js` | Test run before every deploy: the script parses, and every built-in puzzle can be solved. |
| `aws/leapy-stack.yml` | CloudFormation template that creates all the AWS pieces in one step. |
| `.github/workflows/deploy-aws.yml` | The CI/CD pipeline. |

## How a deploy works

1. You push to `main` (or merge a pull request).
2. GitHub Actions installs, builds and tests the game. If the test fails, it stops there.
3. It signs in to AWS through OIDC (no stored keys) as a role that can only upload this site and refresh its CDN.
4. It uploads `index.html` to a private S3 bucket and refreshes CloudFront. The new version is live within a minute or two.

Pull requests are built and tested but never deployed.

## One-time setup (about 15 minutes)

### 1. Create the AWS resources

1. Sign in to the AWS console and pick the **US East (N. Virginia) us-east-1** region (top right).
2. Open **CloudFormation > Create stack > With new resources**.
3. Choose **Upload a template file**, select `aws/leapy-stack.yml`, and click **Next**.
4. Stack name: `leapy`. Parameters:
   - **GitHubOwner**: your GitHub username
   - **GitHubRepo**: `leapy`
   - **CreateGitHubOidcProvider**: `true`, unless **IAM > Identity providers** already lists `token.actions.githubusercontent.com` (then `false`)
   - **AlertEmail**: your email for the spending alert
5. Click **Next** twice, tick **I acknowledge that AWS CloudFormation might create IAM resources**, and click **Submit**.
6. Wait for **CREATE_COMPLETE** (about 5 minutes, because CloudFront takes a while), then open the **Outputs** tab.
7. Check your email and confirm the AWS Budgets alert subscription.

The stack creates a private S3 bucket, a CloudFront distribution with HTTPS, a deploy role
that only this repo's `production` environment can use, and a $0.01 spending alert.

### 2. Connect the GitHub repo

1. In the repo, go to **Settings > Environments > New environment** and name it `production`.
   Under **Deployment branches**, choose **Selected branches** and add `main`.
2. Go to **Settings > Secrets and variables > Actions > Variables** and add four repository variables,
   copying the values from the stack's **Outputs** tab:

   | Variable | Stack output |
   | --- | --- |
   | `AWS_ROLE_ARN` | `AwsRoleArn` |
   | `AWS_REGION` | `AwsRegion` |
   | `S3_BUCKET` | `S3Bucket` |
   | `CLOUDFRONT_DISTRIBUTION_ID` | `CloudFrontDistributionId` |

3. Go to **Actions > Build and deploy to AWS > Run workflow** (or push to `main`).
   The game is at the stack's `SiteUrl` output, like `https://d1234abcd.cloudfront.net`.

## What it costs

Built to stay at $0. Prices checked December 2026:

| Piece | Free offer | Leapy's use |
| --- | --- | --- |
| CloudFront | Always free: 1 TB of data and 10 million requests a month | One 40 KB page, about 14 KB compressed. That's roughly 70 million visits before data runs out, so requests (10 million) are the real limit. |
| CloudFront refreshes | First 1,000 paths a month free | 1 path per deploy |
| S3 | Storage and requests: free in the first 12 months on accounts made before July 15, 2025, covered by sign-up credits on newer accounts | One 40 KB file, read only after a deploy. Even at full price this is a tiny fraction of a cent a month. |
| S3 to CloudFront transfer | Always free | |
| IAM, OIDC, CloudFormation, default encryption | No charge | |
| AWS Budgets | Budgets without actions are free | One alert |
| GitHub Actions | Unlimited minutes on public repos. Private repos get 2,000 minutes a month. | About 1 minute per run |

**Things that would cost money, and that this setup avoids:**
- **Custom domain**: Route 53 charges for the domain and the hosted zone. The free `cloudfront.net` address is used instead.
- **Logging, WAF, Shield Advanced, Lambda@Edge**: all off.
- **Viral traffic**: past 10 million requests a month, CloudFront bills per request. The $0.01 alert emails you the first time any charge appears.

**Optional: no surprise bills at all.** If your AWS account is on the Paid plan, you can attach CloudFront's
**Free flat-rate plan** to the distribution (CloudFront console > your distribution > **Manage plan**).
It costs $0, includes 1 million requests and 100 GB a month, includes 5 GB of S3 storage credits,
and never bills overages. Traffic gets slowed down instead. It's not available to Free-plan accounts.

**To shut everything down:** empty the S3 bucket, then delete the `leapy` stack in CloudFormation.

## Work on it locally

```
npm ci
npm run build   # regenerates the word lists and index.html
npm test        # runs check.js
python3 -m http.server 8000   # then open http://localhost:8000
```

Edit `template.html`, not `index.html`. The puzzle list is the `P` array near the top of its script.

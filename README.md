# Image Processing Microservice on AWS

A Node.js/Express REST API that downloads an image from a public URL, processes it, and returns the filtered image. Built for **Udacity Full Stack Apps on AWS, Lab 3**, and deployed to **AWS Elastic Beanstalk**.

## Project links

- **Source repository:** https://github.com/JekSemolava/udacity-image-processing-microservice
- **Live API example:** http://udacity-image-filter-env.eba-vmieigf3.us-east-1.elasticbeanstalk.com/filteredimage?image_url=https%3A%2F%2Fhttpbin.org%2Fimage%2Fjpeg
- **Elastic Beanstalk application:** `udacity-image-filter`
- **Environment:** `udacity-image-filter-env`
- **AWS Region:** `us-east-1`
- **Deployment platform:** Node.js 22 on Amazon Linux 2023

> **Availability:** The live endpoint works only while the Elastic Beanstalk environment is running. The lab environment may be terminated to control AWS costs.

## Features

- `GET /filteredimage?image_url=...` endpoint for remote image processing.
- Returns the processed image on success (HTTP `200`).
- Validates the image URL and rejects missing or invalid input (HTTP `422`).
- Uses DNS/IP validation to restrict requests to private or local network destinations.
- Uses a custom DNS lookup callback compatible with Node.js 22.
- Removes temporary image files after responding.

## Tech stack

- Node.js and Express
- Jimp image-processing utility (via the project utility module)
- AWS Elastic Beanstalk, Amazon EC2, Amazon Linux 2023
- Git and GitHub

## Repository layout

The application is in the `project starter code/` directory:

```text
project starter code/
├── .elasticbeanstalk/
│   └── config.yml
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── util/
    └── util.js
```

## Run locally

**Prerequisites:** Node.js and npm.

```bash
cd "project starter code"
npm install
npm start
```

The app was tested locally at `http://localhost:8082`. Check the startup output for the actual port; the server supports `process.env.PORT` for deployment.

### Test the API

**Successful image request:**

```bash
curl -L -o filtered-test.jpg -w "HTTP Status: %{http_code}\n"   "http://localhost:8082/filteredimage?image_url=https%3A%2F%2Fhttpbin.org%2Fimage%2Fjpeg"
```

Expected: HTTP `200` and an image file (`filtered-test.jpg`).

**Missing URL validation:**

```bash
curl -i "http://localhost:8082/filteredimage"
```

Expected: HTTP `422` with `A valid image_url is required.`

## Deployment

The project was deployed to the existing Elastic Beanstalk application in `us-east-1` using a single-instance `t3.micro` environment.

Commands used during the project included:

```bash
# Initialize EB configuration (performed during setup)
eb init

# Create the environment (performed once)
eb create udacity-image-filter-env --single --instance_type t3.micro --region us-east-1

# Deploy application updates
eb deploy udacity-image-filter-env

# Inspect status and events
eb status
eb events
```

**Do not rerun `eb create` for an environment that already exists.** Environment creation and running EC2 resources can incur AWS charges. AWS credentials are intentionally not included in this repository.

## Verification

The following checks were completed during the lab:

| Check | Result |
| --- | --- |
| Local server startup | Passed |
| Missing `image_url` | HTTP 422 |
| Valid image processing locally | HTTP 200, JPEG |
| Elastic Beanstalk deployment | Successful |
| Elastic Beanstalk environment health | Green / OK at verification |
| Public filtered-image endpoint | HTTP 200, JPEG (256 × 256 test image) |

To test the deployed endpoint while the environment is active:

```bash
curl -L -o aws-filtered-test.jpg -w "HTTP Status: %{http_code}\n"   "http://udacity-image-filter-env.eba-vmieigf3.us-east-1.elasticbeanstalk.com/filteredimage?image_url=https%3A%2F%2Fhttpbin.org%2Fimage%2Fjpeg"
```

## Submission evidence

Screenshots captured during the lab include:

- `Elastic_Beanstalk_Deployment.png`: environment overview and health.
- `eb_environment.png`: environment listing.
- `eb_events.png`: creation and deployment events.
- `eb_status.png`: CLI status output.
- `github.png`: repository files.
- `VALID_address.png`: processed image displayed in the browser.
- `invalid_address.png`: root route response (not an HTTP 422 test).

These screenshots are submission artifacts and are not necessarily committed to this repository.

## Notes

- The default Elastic Beanstalk URL uses HTTP. Production deployments should configure HTTPS and appropriate security controls.
- The URL validation and DNS restrictions are project safeguards, not a guarantee of comprehensive SSRF protection.
- The Elastic Beanstalk instance may accrue charges while running. Confirm the grader's live-endpoint requirement before terminating the environment.

## Author

Jason Semolava

Developed as part of the Udacity **Full Stack Apps on AWS** coursework.

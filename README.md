<div align="center">

<a href="https://omni-kit-tools.vercel.app"><img src="frontend/public/favicon.svg" width="88" alt="OmniKit icon"></a>

# OmniKit

**Every tool you reach for, in one kit.**<br>
QR codes, passwords, conversions and calculators. Free, open source, no sign-up.

### [Open OmniKit →](https://omni-kit-tools.vercel.app)

[![MIT License](https://img.shields.io/badge/license-MIT-C8F23A.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-C8F23A.svg)](CONTRIBUTING.md)
[![Contributors](https://img.shields.io/github/contributors/abhishekabhang314/OmniKit?color=C8F23A)](https://github.com/abhishekabhang314/OmniKit/graphs/contributors)
[![Open Issues](https://img.shields.io/github/issues/abhishekabhang314/OmniKit?color=C8F23A)](https://github.com/abhishekabhang314/OmniKit/issues)
[![Stars](https://img.shields.io/github/stars/abhishekabhang314/OmniKit?color=C8F23A)](https://github.com/abhishekabhang314/OmniKit/stargazers)

<a href="https://omni-kit-tools.vercel.app"><img src="docs/images/omnikit-demo.gif" width="880" alt="Opening the QR code tool, typing a message, then searching for the EMI calculator"></a>

</div>

## Tools

Click a tool to use it now.

| Tool | What it does |
|---|---|
| [**QR Code**](https://omni-kit-tools.vercel.app/generators/qr-code-generator) | Turns a link or text into a QR code you can download or copy |
| [**Password**](https://omni-kit-tools.vercel.app/generators/password-generator) | Makes strong random passwords with the length and characters you choose |
| [**UUID**](https://omni-kit-tools.vercel.app/generators/uuid-generator) | Makes random IDs (v4) for databases and APIs, up to 25 at once |
| [**Units**](https://omni-kit-tools.vercel.app/converters/unit-converter) | Converts length, weight, temperature, speed and area |
| [**Colour**](https://omni-kit-tools.vercel.app/converters/color-converter) | Converts between HEX, RGB and HSL, and shows the contrast |
| [**EMI**](https://omni-kit-tools.vercel.app/calculators/emi-calculator) | Works out loan payments, total interest and the full schedule |
| [**BMI**](https://omni-kit-tools.vercel.app/calculators/bmi-calculator) | Works out body mass index, in metric or imperial |
| [**Age**](https://omni-kit-tools.vercel.app/calculators/age-calculator) | Gives your exact age and counts down to your next birthday |

**Good to know**

- Results update as you type. There is no "Calculate" button.
- Press <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>/</kbd> to jump to any tool.
- The first result can take up to a minute after a quiet period, while the free host starts up.

Missing something? [Suggest a tool](https://github.com/abhishekabhang314/OmniKit/issues) or [build it](#add-a-tool).

## Run it on your computer

You need [Git](https://git-scm.com), [Python 3.11+](https://python.org) and [Node.js 20.19+ or 22.12+](https://nodejs.org).

**1. Get the code**

```bash
git clone https://github.com/abhishekabhang314/OmniKit.git
cd OmniKit
```

**2. Start the backend**

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # macOS or Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

**3. Start the frontend** in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The API runs on http://localhost:8000, with interactive docs at http://localhost:8000/docs.

<details>
<summary>Something not working?</summary>

- **Tools keep saying "Hold tight":** check that the backend is running on port 8000.
- **The backend is running but tools still fail:** open the site at exactly `http://localhost:5173`. The backend refuses other addresses unless they are in `ALLOWED_ORIGINS`.
- **Using `dev.bat` on Windows:** it starts both servers, but expects the Python environment in a `py_venv` folder next to the project folder, not in `backend/venv`.

</details>

## Add a tool

A tool is one Python function, one API route, one React component and one entry in `tools.json`. The site builds its menus, search and pages from that entry.

1. Read the [Contributing Guide](CONTRIBUTING.md) for the steps and rules.
2. Use the [Tool Developer Guide](docs/TOOL_DEVELOPER_GUIDE.md) for ready-made inputs, results and buttons.
3. Open a pull request.

Run the tests before you do:

```bash
cd backend
pip install -r requirements-dev.txt
pytest

cd ../frontend
npm test
npm run build
```

## How it works

The **React 19** site (Vite, GSAP, Lenis) sends your input to a **FastAPI** backend, which does the calculation in plain Python and sends back the result. The site is hosted on Vercel and the API on Render.

```text
backend/
  tools/       one Python file per tool
  routers/     API routes by category
  tests/
frontend/src/
  registry/    tools.json, the list of tools
  tools/       one React component per tool
  components/  shared layout and controls
```

More in the [architecture overview](docs/ARCHITECTURE.md) and the [changelog](docs/CHANGELOG.md).

## License

[MIT](LICENSE). Free to use, change and share.

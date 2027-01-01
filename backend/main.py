import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from routers import calculators, converters, generators
from tools.errors import ToolInputError

load_dotenv()
logger = logging.getLogger("uvicorn.error")

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("OmniKit API starting up...")
    yield
    print("OmniKit API shutting down...")

app = FastAPI(
    title="OmniKit API",
    description="Backend API for OmniKit — community utility tools",
    version=os.getenv("APP_VERSION", "0.1.0"),
    lifespan=lifespan,
)

# CORS — allow frontend to call the API
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Input a tool cannot handle is a 422 with a reason. Left unhandled it becomes a
# 500 without CORS headers, which browsers report as a network failure. Any other
# exception is a bug: it stays a 500, with its traceback in the log.
@app.exception_handler(ToolInputError)
async def invalid_input(request: Request, exc: ToolInputError):
    return JSONResponse(status_code=422, content={"detail": str(exc)})

@app.exception_handler(ArithmeticError)
async def out_of_range(request: Request, exc: ArithmeticError):
    logger.warning("Out of range: %s", request.url.path, exc_info=exc)
    return JSONResponse(
        status_code=422,
        content={"detail": "These numbers are too large or too small to calculate."},
    )

# Register routers
app.include_router(generators.router, prefix="/api/generators", tags=["Generators"])
app.include_router(converters.router, prefix="/api/converters", tags=["Converters"])
app.include_router(calculators.router, prefix="/api/calculators", tags=["Calculators"])

@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "ok",
        "message": "OmniKit API is running",
        "docs": "/docs",
    }

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}
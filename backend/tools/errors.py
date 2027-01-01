"""Errors shared by the tools."""


class ToolInputError(ValueError):
    """Input a tool cannot handle. The API answers 422 with this message."""

"""Unit Converter — uses the `pint` library for unit conversions."""

import math

from pint import UnitRegistry
from pint.errors import PintError
from pydantic import BaseModel

from tools.errors import ToolInputError

ureg = UnitRegistry()

SUPPORTED_CATEGORIES = {
    "length": ["meter", "kilometer", "mile", "yard", "foot", "inch", "centimeter", "millimeter"],
    "weight": ["kilogram", "gram", "pound", "ounce", "ton"],
    "temperature": ["celsius", "fahrenheit", "kelvin"],
    "speed": ["meter_per_second", "kilometer_per_hour", "mile_per_hour", "knot"],
    "area": ["square_meter", "square_kilometer", "square_mile", "acre", "hectare"],
}

class UnitConvertRequest(BaseModel):
    value: float
    from_unit: str
    to_unit: str

class UnitConvertResponse(BaseModel):
    result: float
    from_unit: str
    to_unit: str
    formula: str

def convert_unit(request: UnitConvertRequest) -> UnitConvertResponse:
    """Convert a value from one unit to another using pint."""
    # Quantity() rather than value * unit: multiplying an offset unit such as
    # celsius raises OffsetUnitCalculusError.
    try:
        quantity = ureg.Quantity(request.value, request.from_unit)
        converted = quantity.to(request.to_unit)
    except PintError as e:
        raise ToolInputError(str(e)) from e
    result = round(converted.magnitude, 6)
    if not math.isfinite(result):
        raise OverflowError("result is not finite")

    return UnitConvertResponse(
        result=result,
        from_unit=request.from_unit,
        to_unit=request.to_unit,
        formula=f"{request.value} {request.from_unit} = {result} {request.to_unit}",
    )

def get_supported_units() -> dict:
    return SUPPORTED_CATEGORIES
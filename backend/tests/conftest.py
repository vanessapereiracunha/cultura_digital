from __future__ import annotations

import asyncio
import inspect


def pytest_configure(config):
    """Register markers used by the suite to avoid unknown-mark warnings."""
    config.addinivalue_line("markers", "asyncio: mark test as async")


def pytest_pyfunc_call(pyfuncitem):
    """Run async tests without requiring pytest-asyncio plugin."""
    testfunction = pyfuncitem.obj
    if not inspect.iscoroutinefunction(testfunction):
        return None

    funcargs = {
        arg: pyfuncitem.funcargs[arg]
        for arg in pyfuncitem._fixtureinfo.argnames
        if arg in pyfuncitem.funcargs
    }
    asyncio.run(testfunction(**funcargs))
    return True

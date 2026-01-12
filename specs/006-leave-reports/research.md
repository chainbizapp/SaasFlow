# Research: Excel Library Selection

**Feature**: Leave Reports (006)
**Date**: 2026-01-13

## Decision: ClosedXML

We will use **ClosedXML** for generating Excel files.

## Rationale
1.  **License**: MIT License, free for commercial use. (EPPlus moved to a paid license for typical commercial use cases versions 5+).
2.  **API Usability**: Fluent and intuitive API for creating spreadsheets.
3.  **Compatibility**: Supports .NET Standard/Core well.

## Alternatives Considered

- **EPPlus**: Powerful, but licensing model (Polyform Noncommercial) is restrictive for many use cases unless paid.
- **NPOI**: Port of Java POI. robust but API is less idiomatic to C#.
- **Open XML SDK**: Official MS library. Very low level and verbose. Harder to use for simple tasks.

## Implementation Details for ClosedXML in .NET 10
- Add package: `dotnet add package ClosedXML`
- Usage: `using var workbook = new XLWorkbook();` -> `workbook.SaveAs(stream);`

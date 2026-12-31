/**
 * Stackra file contract:
 * Purpose: the root module of @retail-os/till. Gen finds it by name and writes the desktop entry that starts it
 *          (`.stackra/entry/electron.ts`, ADR 0295 decision 7).
 * Boundary: declares the root module and the modules it imports; no providers and no routes of its own.
 * Runtime: node
 * Governing contract: ADR 0294 (rule R12, decisions 14 and 16); ADR 0295 (decisions 7 and 10).
 */
import { Module } from "@stackra/container";

/** The root module of the till app; package modules it uses join `imports`. */
export class TillModule extends Module({ imports: [] }) {}

/**
 * Stackra file contract:
 * Purpose: Stackra DI container factory for Organza Staff SDUI runtime.
 * Boundary: Container wiring only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Container, type Token } from "@stackra/container";
import { Renderer } from "@stackra/experience/contracts";
import { NativeRendererDriver } from "@stackra/experience/native";
import { I18nConfig } from "@stackra/i18n";

import { ensureStaffBlocksRegistered } from "#src/experience/register-staff-blocks";

/** Create the Stackra DI container with NativeRendererDriver and I18nConfig bound. */
export async function createStaffContainer(): Promise<Container> {
  ensureStaffBlocksRegistered();
  return Container.create(
    [
      {
        member: "@retail-os/staff",
        modules: {},
        bindings: [],
        drivers: [
          {
            port: Renderer,
            candidates: { native: () => Promise.resolve(NativeRendererDriver) },
          },
        ],
        replacements: [],
      },
    ],
    {
      overrides: new Map<Token, object>([
        [Renderer, new NativeRendererDriver()],
        [I18nConfig, new I18nConfig()],
      ]),
    },
  );
}

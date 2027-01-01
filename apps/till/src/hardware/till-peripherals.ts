/**
 * Stackra file contract:
 * Purpose: wires all seven @stackra/peripherals POS ports (ReceiptPrinter, LabelPrinter, CashDrawer,
 *          BarcodeScanner, Scale, CustomerDisplay, CardTerminal) plus @stackra/native-customer-display's
 *          ExternalCustomerDisplayDriver.
 * Boundary: main process and tests; selects memory drivers in dev/tests and desktop hardware drivers in live mode.
 * Runtime: node
 * Governing contract: ADR 0253; ADR 0305 (rule 10); ADR 0339; ADR 0377; ADR 0478
 */
import { ExternalCustomerDisplayDriver } from "@stackra/native-customer-display";
import {
  ChannelCustomerDisplayDriver,
  MemoryBarcodeScannerDriver,
  MemoryCardTerminalDriver,
  MemoryCashDrawerDriver,
  MemoryCustomerDisplayDriver,
  MemoryLabelPrinterDriver,
  MemoryReceiptPrinterDriver,
  MemoryScaleDriver,
  PeripheralsConfig,
  PrinterKickCashDrawerDriver,
} from "@stackra/peripherals";
import type {
  BarcodeScanner,
  CardTerminal,
  CashDrawer,
  CustomerDisplay,
  LabelPrinter,
  ReceiptPrinter,
  Scale,
} from "@stackra/peripherals/contracts";
import {
  EcrCardTerminalDriver,
  EscposReceiptPrinterDriver,
  HidBarcodeScannerDriver,
  ZplLabelPrinterDriver,
} from "@stackra/peripherals/desktop";

type HardwareMode = "memory" | "live";

interface TillPeripheralsOptions {
  readonly mode?: HardwareMode;
  readonly printerAddress?: string;
  readonly labelPrinterAddress?: string;
  readonly cardTerminalAddress?: string;
  readonly drawerPin?: 0 | 1;
}

interface TillPeripheralsKit {
  readonly mode: HardwareMode;
  readonly receiptPrinter: ReceiptPrinter;
  readonly labelPrinter: LabelPrinter;
  readonly cashDrawer: CashDrawer;
  readonly barcodeScanner: BarcodeScanner;
  readonly scale: Scale;
  readonly customerDisplay: CustomerDisplay;
  readonly externalCustomerDisplay: ExternalCustomerDisplayDriver;
  readonly cardTerminal: CardTerminal;
  readonly simulateScan: (code: string) => boolean;
  readonly probeAll: () => Promise<Record<string, { ok: boolean; driver: string }>>;
}

/** Creates the seven-port @stackra/peripherals hardware kit (memory in dev/tests, desktop drivers in live mode). */
export function createTillPeripherals(options: TillPeripheralsOptions = {}): TillPeripheralsKit {
  const mode: HardwareMode =
    options.mode ?? (process.env.TILL_HARDWARE_MODE === "live" ? "live" : "memory");

  const config = new PeripheralsConfig();
  (config as unknown as Record<string, unknown>).printerAddress =
    options.printerAddress ?? process.env.TILL_PRINTER_ADDRESS ?? "";
  (config as unknown as Record<string, unknown>).labelPrinterAddress =
    options.labelPrinterAddress ?? process.env.TILL_LABEL_PRINTER_ADDRESS ?? "";
  (config as unknown as Record<string, unknown>).cardTerminalAddress =
    options.cardTerminalAddress ?? process.env.TILL_CARD_TERMINAL_ADDRESS ?? "";
  (config as unknown as Record<string, unknown>).drawerPin = options.drawerPin ?? 0;

  const externalCustomerDisplay = new ExternalCustomerDisplayDriver();

  if (mode === "live") {
    const receiptPrinter = new EscposReceiptPrinterDriver(config);
    const labelPrinter = new ZplLabelPrinterDriver(config);
    const cashDrawer = new PrinterKickCashDrawerDriver(receiptPrinter, config);
    const clock = { now: () => new Date() } as never;
    const barcodeScanner = new HidBarcodeScannerDriver(config, clock);
    const memoryScale = new MemoryScaleDriver();
    const customerDisplay = new ChannelCustomerDisplayDriver();
    const cardTerminal = new EcrCardTerminalDriver();

    return {
      mode,
      receiptPrinter,
      labelPrinter,
      cashDrawer,
      barcodeScanner,
      scale: memoryScale,
      customerDisplay,
      externalCustomerDisplay,
      cardTerminal,
      simulateScan: () => false,
      probeAll: async () => {
        const [rp, lp, cd, bs, sc, disp, extDisp, ct] = await Promise.all([
          receiptPrinter.probe(),
          labelPrinter.probe(),
          cashDrawer.probe(),
          barcodeScanner.probe(),
          memoryScale.probe(),
          customerDisplay.probe(),
          externalCustomerDisplay.probe(),
          cardTerminal.status(),
        ]);
        return {
          receiptPrinter: { ok: rp.ok, driver: "escpos" },
          labelPrinter: { ok: lp.ok, driver: "zpl" },
          cashDrawer: { ok: cd.ok, driver: "printer_kick" },
          barcodeScanner: { ok: bs.ok, driver: "hid" },
          scale: { ok: sc.ok, driver: "memory (desktop serial gap)" },
          customerDisplay: { ok: disp.ok, driver: "channel + electron-second-screen" },
          externalCustomerDisplay: { ok: extDisp.ok, driver: "@stackra/native-customer-display" },
          cardTerminal: { ok: ct.ok, driver: "ecr" },
        };
      },
    };
  }

  const receiptPrinter = new MemoryReceiptPrinterDriver();
  const labelPrinter = new MemoryLabelPrinterDriver();
  const cashDrawer = new MemoryCashDrawerDriver();
  const barcodeScanner = new MemoryBarcodeScannerDriver();
  const scale = new MemoryScaleDriver();
  const customerDisplay = new MemoryCustomerDisplayDriver();
  const cardTerminal = new MemoryCardTerminalDriver();

  return {
    mode,
    receiptPrinter,
    labelPrinter,
    cashDrawer,
    barcodeScanner,
    scale,
    customerDisplay,
    externalCustomerDisplay,
    cardTerminal,
    simulateScan: (code: string) => {
      barcodeScanner.emit(code);
      return true;
    },
    probeAll: async () => {
      const [rp, lp, cd, bs, sc, disp, extDisp, ct] = await Promise.all([
        receiptPrinter.probe(),
        labelPrinter.probe(),
        cashDrawer.probe(),
        barcodeScanner.probe(),
        scale.probe(),
        customerDisplay.probe(),
        externalCustomerDisplay.probe(),
        cardTerminal.status(),
      ]);
      return {
        receiptPrinter: { ok: rp.ok, driver: "memory" },
        labelPrinter: { ok: lp.ok, driver: "memory" },
        cashDrawer: { ok: cd.ok, driver: "memory" },
        barcodeScanner: { ok: bs.ok, driver: "memory" },
        scale: { ok: sc.ok, driver: "memory" },
        customerDisplay: { ok: disp.ok, driver: "memory" },
        externalCustomerDisplay: { ok: extDisp.ok, driver: "@stackra/native-customer-display" },
        cardTerminal: { ok: ct.ok, driver: "memory" },
      };
    },
  };
}

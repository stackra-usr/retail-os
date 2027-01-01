/**
 * Stackra file contract:
 * Purpose: Vite renderer build config for @retail-os/till (React 19 + Tailwind CSS v4 + Stackra UI).
 * Boundary: build configuration only.
 * Runtime: node
 * Governing contract: ADR 0299
 */
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vite";

const HEROUI_REAL_PATH = fileURLToPath(import.meta.resolve("@heroui/react"));

/**
 * Compatibility shim for @stackra/ui@0.37.1 under Vite 8 + HeroUI 3.2.6:
 * - @stackra/ui/react re-exports `Sheet` from @heroui/react (renamed to Drawer in 3.2.6)
 * - @stackra/ui/react statically imports optional peer deps (motion/react, recharts,
 *   react-hook-form, lucide-react, @stackra/icons/react/lucide-icons) that are unused
 *   in the till renderer and not declared in the retail-os catalog.
 */
function stackraUi037CompatPlugin(): Plugin {
  const virtualModules: Record<string, string> = {
    "\0virtual:heroui-react-shim": `export * from ${JSON.stringify(HEROUI_REAL_PATH)};\nexport { Drawer as Sheet } from ${JSON.stringify(HEROUI_REAL_PATH)};\n`,
    "\0virtual:motion-react-shim": `
      import React from "react";
      const motion = new Proxy({}, {
        get: (_, tag) => React.forwardRef(({ children, initial, animate: _a, exit, transition, whileHover, whileTap, layout, ...rest }, ref) =>
          React.createElement(String(tag), { ...rest, ref }, children)
        ),
      });
      export const AnimatePresence = ({ children }) => React.createElement(React.Fragment, null, children);
      export const MotionConfig = ({ children }) => React.createElement(React.Fragment, null, children);
      export const animate = () => ({ stop: () => {} });
      export const useAnimate = () => [{ current: null }, animate];
      export const useMotionValue = (initial) => ({ get: () => initial, set: () => {}, on: () => () => {} });
      export const useReducedMotion = () => true;
      export { motion };
      export default { motion, AnimatePresence, MotionConfig };
    `,
    "\0virtual:recharts-shim": `
      import React from "react";
      const Stub = ({ children }) => React.createElement("div", null, children);
      export const Area = Stub;
export const AreaChart = Stub;
export const Bar = Stub;
export const BarChart = Stub;
export const Brush = Stub;
export const CartesianGrid = Stub;
export const Cell = Stub;
export const ComposedChart = Stub;
export const Label = Stub;
export const Line = Stub;
export const LineChart = Stub;
export const Pie = Stub;
export const PieChart = Stub;
export const PolarAngleAxis = Stub;
export const PolarGrid = Stub;
export const PolarRadiusAxis = Stub;
export const Radar = Stub;
export const RadarChart = Stub;
export const RadialBar = Stub;
export const RadialBarChart = Stub;
export const ReferenceArea = Stub;
export const ReferenceLine = Stub;
export const Scatter = Stub;
export const ScatterChart = Stub;
export const Tooltip = Stub;
export const XAxis = Stub;
export const YAxis = Stub;
export const ZAxis = Stub;
      export const ResponsiveContainer = Stub;
      export default { ResponsiveContainer };
    `,
    "\0virtual:react-hook-form-shim": `
      export const useForm = () => ({ register: () => ({}), handleSubmit: (fn) => fn, formState: { errors: {} }, control: {} });
      export const Controller = ({ render }) => (render ? render({ field: {}, fieldState: {} }) : null);
      export const FormProvider = ({ children }) => children;
      export const useFormContext = () => null;
      export const useController = () => ({ field: {}, fieldState: {} });
      export const get = (obj, path) => (obj && path ? obj[path] : undefined);
      export const set = () => {};
      export default { useForm, Controller, FormProvider, useFormContext };
    `,
    "\0virtual:lucide-react-shim": `
      import React from "react";
      const Icon = React.forwardRef((props, ref) => React.createElement("span", { ...props, ref }));
      export const Check = Icon;
export const Minus = Icon;
      export const LucideProvider = ({ children }) => React.createElement(React.Fragment, null, children);
      export default {};
    `,
    "\0virtual:stackra-lucide-icons-shim": `
      import React from "react";
      const Icon = React.forwardRef((props, ref) => React.createElement("span", { ...props, ref }));
      export const ArrowDown = Icon;
export const ArrowUp = Icon;
export const ArrowUpDown = Icon;
export const Ban = Icon;
export const BatteryFull = Icon;
export const Bell = Icon;
export const Bold = Icon;
export const Bookmark = Icon;
export const BookmarkPlus = Icon;
export const Camera = Icon;
export const Captions = Icon;
export const CaptionsOff = Icon;
export const ChartColumn = Icon;
export const Check = Icon;
export const ChevronDown = Icon;
export const ChevronLeft = Icon;
export const ChevronRight = Icon;
export const ChevronUp = Icon;
export const ChevronsDownUp = Icon;
export const ChevronsRight = Icon;
export const ChevronsUpDown = Icon;
export const CircleAlert = Icon;
export const CircleCheck = Icon;
export const CircleDashed = Icon;
export const CircleDot = Icon;
export const CircleQuestionMark = Icon;
export const Code = Icon;
export const Columns3 = Icon;
export const Copy = Icon;
export const Download = Icon;
export const Ellipsis = Icon;
export const Eye = Icon;
export const EyeOff = Icon;
export const File = Icon;
export const FileArchive = Icon;
export const FileImage = Icon;
export const FileMusic = Icon;
export const FileQuestionMark = Icon;
export const FileSpreadsheet = Icon;
export const FileText = Icon;
export const FileVideoCamera = Icon;
export const GripVertical = Icon;
export const Group = Icon;
export const Heading1 = Icon;
export const Heading2 = Icon;
export const Heading3 = Icon;
export const Hourglass = Icon;
export const Image = Icon;
export const ImageOff = Icon;
export const Images = Icon;
export const Inbox = Icon;
export const Info = Icon;
export const Italic = Icon;
export const LayoutGrid = Icon;
export const Link = Icon;
export const Link2 = Icon;
export const List = Icon;
export const ListFilter = Icon;
export const ListOrdered = Icon;
export const Lock = Icon;
export const LogIn = Icon;
export const Maximize = Icon;
export const Maximize2 = Icon;
export const MessageCircle = Icon;
export const MessageSquare = Icon;
export const Mic = Icon;
export const Minimize = Icon;
export const Minimize2 = Icon;
export const Minus = Icon;
export const MousePointer2 = Icon;
export const MoveHorizontal = Icon;
export const OctagonX = Icon;
export const PanelLeftClose = Icon;
export const PanelLeftOpen = Icon;
export const Pause = Icon;
export const Pencil = Icon;
export const Pin = Icon;
export const PinOff = Icon;
export const Play = Icon;
export const Plus = Icon;
export const Quote = Icon;
export const Redo2 = Icon;
export const RefreshCw = Icon;
export const RotateCcw = Icon;
export const Rows3 = Icon;
export const SearchX = Icon;
export const ServerCrash = Icon;
export const Share2 = Icon;
export const Sheet = Icon;
export const ShieldAlert = Icon;
export const Sigma = Icon;
export const Signal = Icon;
export const SlidersHorizontal = Icon;
export const Sparkles = Icon;
export const Square = Icon;
export const SquareDot = Icon;
export const SquareKanban = Icon;
export const Star = Icon;
export const Strikethrough = Icon;
export const Table2 = Icon;
export const TextWrap = Icon;
export const ThumbsDown = Icon;
export const ThumbsUp = Icon;
export const Trash = Icon;
export const TriangleAlert = Icon;
export const Underline = Icon;
export const Undo2 = Icon;
export const Upload = Icon;
export const UserRound = Icon;
export const Volume2 = Icon;
export const VolumeX = Icon;
export const Wifi = Icon;
export const WifiOff = Icon;
export const X = Icon;
      export default {};
    `,
  };

  return {
    name: "stackra-ui-037-compat",
    enforce: "pre",
    resolveId(source, importer) {
      if (
        source === "@heroui/react" &&
        importer &&
        !importer.includes("virtual:heroui-react-shim")
      ) {
        return "\0virtual:heroui-react-shim";
      }
      if (source === "motion/react") return "\0virtual:motion-react-shim";
      if (source === "recharts") return "\0virtual:recharts-shim";
      if (source === "react-hook-form") return "\0virtual:react-hook-form-shim";
      if (source === "lucide-react") return "\0virtual:lucide-react-shim";
      if (source === "@stackra/icons/react/lucide-icons")
        return "\0virtual:stackra-lucide-icons-shim";
      return null;
    },
    load(id) {
      return virtualModules[id] ?? null;
    },
  };
}

export default defineConfig({
  plugins: [stackraUi037CompatPlugin(), react(), tailwindcss()],
  root: "src/renderer",
  base: "./",
  build: {
    outDir: "../../dist/renderer",
    emptyOutDir: true,
    sourcemap: true,
  },
  server: {
    port: 5175,
    strictPort: true,
  },
});

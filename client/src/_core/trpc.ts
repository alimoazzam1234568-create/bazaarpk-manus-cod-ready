import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "../../../server/routers";

/**
 * Typed tRPC React client. The AppRouter import is type-only, so no
 * server code is ever bundled into the browser build.
 */
export const trpc = createTRPCReact<AppRouter>();

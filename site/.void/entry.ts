import { WorkerEntrypoint } from "cloudflare:workers";
import app, { scheduled, __voidCollectPrerenderPaths, __voidRenderStaticNotFound, __voidHandleInternalRoute, __withRawEnv } from 'virtual:void-routes';

import { withRuntimeEnv } from "D:\\Coding\\Mern\\MernStack\\portpilot\\site\\node_modules\\.pnpm\\void@1.10.0_@types+node@26._39aea8bdeabfb48b5a1dd512bdc2b577\\node_modules\\void\\dist\\runtime\\env\\runtime.mjs";
import { handleIsr } from "D:\\Coding\\Mern\\MernStack\\portpilot\\site\\node_modules\\.pnpm\\@void+isr@1.10.0\\node_modules\\@void\\isr\\dist\\runtime.mjs";
import { __VOID_ISR_REVALIDATE, __VOID_ISR_PAGES, __VOID_ISR_PATH_REVALIDATE, __VOID_ISR_DEPLOYMENT_ID } from 'virtual:void-routes';
import { filterInternalBindings as __filterBindings, createWorkerFetch as __createWorkerFetch } from "D:\\Coding\\Mern\\MernStack\\portpilot\\site\\node_modules\\.pnpm\\void@1.10.0_@types+node@26._39aea8bdeabfb48b5a1dd512bdc2b577\\node_modules\\void\\dist\\runtime\\routing\\index.mjs";
const __filterInternalBindings = (env) => __filterBindings(env, ["__VOID_","__PROJECT_"], ["ISR_CACHE"]);
import { createAssetFallback as __createAssetFallback } from "D:\\Coding\\Mern\\MernStack\\portpilot\\site\\node_modules\\.pnpm\\void@1.10.0_@types+node@26._39aea8bdeabfb48b5a1dd512bdc2b577\\node_modules\\void\\dist\\runtime\\routing\\index.mjs";
const serveWithAssets = __createAssetFallback({"assetsDir":"assets","serveSpaFallback":false,"notFound":"none"});

const __voidFetch = __createWorkerFetch({
    app, assets: serveWithAssets, withRawEnv: __withRawEnv, withRuntimeEnv,
    staticNotFound: __voidRenderStaticNotFound,
    filterBindings: __filterInternalBindings,
    internalRoute: __voidHandleInternalRoute,
    collectPrerenderPaths: __voidCollectPrerenderPaths, isr: { deploymentId: __VOID_ISR_DEPLOYMENT_ID, handle: (request, env, ctx, render) => handleIsr(request, env, ctx, { revalidate: __VOID_ISR_REVALIDATE, pages: __VOID_ISR_PAGES, pathRevalidate: __VOID_ISR_PATH_REVALIDATE, deploymentId: __VOID_ISR_DEPLOYMENT_ID, queryAllowlist: undefined }, render) }
  });
async function handleScheduled(controller, env, ctx) {
  env.__VOID_ISR_DEPLOYMENT_ID ??= __VOID_ISR_DEPLOYMENT_ID;
  const userEnv = __filterInternalBindings(env);
  return withRuntimeEnv(env, () => scheduled(controller, userEnv, ctx));
}






export default class extends WorkerEntrypoint {
  async fetch(request) { return __voidFetch(request, this.env, this.ctx); }
  async scheduled(controller) { return handleScheduled(controller, this.env, this.ctx); }
}
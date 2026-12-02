export { default, generateMetadata, generateStaticParams } from "@phosphoros/site/routes/section";

// Route config stays in the route file, where Next reads it: only the plan's own sections exist.
export const dynamicParams = false;

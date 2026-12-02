export {
  default,
  generateMetadata,
  generateStaticParams,
} from "@phosphoros/site/routes/technology";

// Route config stays in the route file, where Next reads it: only the plan's technologies exist.
export const dynamicParams = false;

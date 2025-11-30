/** @jsxImportSource hono/jsx */

export async function renderToHtml(Component: any, props = {}) {
  const vnode = await Component(props);
  return vnode.toString();
}

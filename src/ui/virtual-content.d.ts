// The plugin in pipeline/content-plugin.ts supplies this module.
declare module 'virtual:content' {
  const content: import('../content/site-content').SiteContent
  export default content
}

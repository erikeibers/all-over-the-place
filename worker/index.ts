export default {
  fetch() {
    return Response.json({ code: 'NOT_FOUND' }, { status: 404 })
  },
} satisfies ExportedHandler

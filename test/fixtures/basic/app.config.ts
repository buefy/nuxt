export default defineAppConfig({
    buefy: {
        defaultDateFormatter: (date: Date) => `year ${date.getFullYear()}`,
    },
})

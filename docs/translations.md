# Adding or changing text

1. Add the key to the `en` object in `src/i18n/messages.ts`, then the same key to the `ar` object. The Arabic object
   is typed so a missing key does not compile.
2. Use `{name}` for values you fill in with `tr('key', { name })`. Keep the same placeholders in both languages
   (`npm test` checks this).
3. For a number of minutes use `{n|min}` in Arabic so "دقيقة", "دقيقتان" and "دقائق" agree with the number.
4. Avoid putting a bare number next to a noun in Arabic ("24 turns"); rephrase so no plural agreement is needed.
5. Write place names, units and street names so they read well when mirrored: do not use arrow characters (→) in text.

Arabic place names in this repository were written by the project's author and should be checked by a native reader.

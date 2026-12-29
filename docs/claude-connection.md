# Connecting Claude to the panel

Once connected, you tell Claude what happened in a chat and it writes it into
the panel: a call with a company, a bill that was paid, a task that is done. It
can also look things up and read out what needs attention today.

## Connect it (the owner, once)

1. Open [claude.ai/customize/connectors](https://claude.ai/customize/connectors) and choose
   **Add custom connector**.
2. Name it, and paste `https://admin.webfarmtech.com/api/mcp` as the address.
3. Claude opens the panel. Sign in as the owner and tap **Allow**.

The panel lists the connection under **Settings → Claude**. **Turn off** there
ends it at once, together with any address it made for a photo. It also stops
while the login that allowed it is turned off.

## What it can and cannot do

| It can | It can never |
| --- | --- |
| See everything in the panel | Delete or cancel anything |
| Add and change companies, tasks, projects and weekly numbers | Change profit shares, capital or project fees |
| Add bills and payments, with their photos | Make logins or keys |
| Write down what the partners answered | Publish on the website |

The rule is in the services (`must()` in `src/server/actor.ts`), not only in the
list of operations. Everything it changes is in **History** under its name.

## Photos

A photo never travels through the chat. Claude asks for an address with
`photo_link` and sends the file there:

```bash
curl --data-binary @bill.jpg https://admin.webfarmtech.com/api/upload/<address>
```

The address takes one photo or PDF of up to 4 MB, once, within 20 minutes. When
Claude has no way to send a file, it gives you the page of the entry instead, and
you add the photo there.

## Records from the old sheets

On a new panel Claude also has `import_link` and `close_import`. The first gives
an address that takes a prepared file of old records. Sending the same file again
adds nothing twice. The second ends the move once the totals were compared, and
then both go away. The owner can open the import again in Settings.

## For a script or a scheduled job

Make a key under **Settings → Claude → Make a key**. It is shown once.

```bash
curl https://admin.webfarmtech.com/api/v1 -H "x-api-key: $PANEL_KEY"            # lists the operations
curl -X POST https://admin.webfarmtech.com/api/v1/today -H "x-api-key: $PANEL_KEY"
curl -X POST https://admin.webfarmtech.com/api/v1/log_contact -H "x-api-key: $PANEL_KEY" \
  -H "Content-Type: application/json" \
  -d '{"company":"Example Traders","kind":"call","result":"talked","next_step":"Send the price","next_date":"2027-01-04"}'
```

A key has the same limits as the connection. It is not the blog key, which only
reaches articles (see [`blog-automation.md`](blog-automation.md)).

## Adding an operation

Operations live in one list in `src/server/operations.ts`, which serves both the
connector and `/api/v1`. Describe it in one or two plain sentences, because that
text is what Claude reads to choose it, and mark `reads: true` when it only looks
something up.

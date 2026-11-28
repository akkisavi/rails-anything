---
title: "Front door और wire"
description: "Rails को original के आगे रखें और routes को एक-एक करके उस पर ले जाएँ।"
---

# Front door और wire

```sh
ruby-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
ruby-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` `rails/` में Rails app बनाता है, daisyUI जोड़ता है, और एक छोटा Rack middleware install करता है
जो हर वह request original (`RUBY_ANYTHING_ORIGINAL_URL`) पर proxy करता है जो Rails के पास नहीं है।

**Fallback rate** recorded cases का वह हिस्सा है जिसका जवाब अब भी original देता है। यह सिर्फ़ नीचे
जाता है।

## Route wire करें

```sh
ruby-anything app wire <repo> <unit> --route "GET /products/:id"
```

हर method और path के लिए एक (prefix के लिए `ANY /admin/*`)। हर wired route का एक kill switch होता है:
`RUBY_ANYTHING_UNIT_<NAME>=original` उसे वापस original पर भेज देता है।

हर route के लिए: वे units port करें जिन्हें वह call करता है, उसी table वाला model, उसी path, params,
status codes, redirects और JSON shape वाला controller action, फिर view। उसे wire करें, और
`app replay` फिर से 100% होना चाहिए, कम fallback rate के साथ।

## CLI tools

किसी CLI का front door `rails/bin/<name>` है: `app wire <repo> <unit> --command
<name>` से wire किया गया command Rails में चलता है, बाकी हर invocation original को exec करता है।

## Status

```sh
ruby-anything app status <repo>     # fallback rate, wired routes, units done
```

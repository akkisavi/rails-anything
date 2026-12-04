---
title: "FAQ"
description: "Rails Anything के बारे में आम सवाल।"
---

# FAQ

## क्या यह मेरा code translate करता है?

नहीं। Ruby आपका coding agent लिखता है। Rails Anything original का behavior record करता है,
app को Rails front door के पीछे चलता रखता है, और बताता है कि हर हिस्सा कब मेल खाता है।

## क्या यह original को बदलता है?

नहीं। यह जो कुछ भी लिखता है, वह `<repo>/rails/` में रहता है। `--from-tests` आपके tests चलते समय एक source file को
instrument करता है और बाद में उसे byte-for-byte restore कर देता है।

## क्या इसे अपने app पर चलाना safe है?

Recording के दौरान original का असली code चलता है। एक copy पर काम करें, test database के साथ (`--db-reset`)।
इसे कभी production data पर न चलाएँ।

## Rails, Hotwire और daisyUI ही क्यों?

ये default target stack हैं: Turbo और Stimulus के साथ server-rendered HTML, जिसकी styling
Tailwind और daisyUI से होती है। आपके ADRs कुछ और भी चुन सकते हैं।

## यह idea कहाँ से आया?

Rails Anything, Erkam Yaman के [rust-anything](https://github.com/erkamyaman/rust-anything) से प्रेरित है,
जो इसी तरह apps को Rust पर migrate करता है। अगर आप code को Rust पर ले जा रहे हैं, तो उसे इस्तेमाल करें।

#!/bin/sh
# head.part + data.js + app.js -> ../index.html (tek dosya)
cd "$(dirname "$0")" && { cat head.part; echo '<script>'; echo '{'; cat data.js app.js; echo '}'; echo '</script></body></html>'; } > ../index.html

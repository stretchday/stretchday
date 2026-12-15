/* Settings for your copy of Stretch Day.
   source:  where people can get this app's code. Left empty, it is worked out
            automatically on GitHub Pages. Set it if you host the app elsewhere:
            the AGPL asks you to offer users the source code.
   support: your tip page, such as "https://ko-fi.com/yourname".
            The "Support this project" link stays hidden until you fill this in. */
window.STRETCH = { source: "", support: "" };

if (!window.STRETCH.source && location.hostname.endsWith(".github.io"))
  window.STRETCH.source = "https://github.com/" + location.hostname.split(".")[0] + "/" + (location.pathname.split("/")[1] || location.hostname);

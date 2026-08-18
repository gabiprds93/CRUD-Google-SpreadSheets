const fs = require("fs");
const path = require("path");
const vm = require("vm");
const $ = require("jquery");
const { createInstrumenter } = require("istanbul-lib-instrument");

const mainPath = path.join(__dirname, "..", "main.js");
const indexHtml = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const mainSource = fs.readFileSync(mainPath, "utf8");
const instrumenter = createInstrumenter();
const instrumentedMainSource = instrumenter.instrumentSync(mainSource, mainPath);
const bodyMarkup = indexHtml
  .match(/<body[^>]*>([\s\S]*)<\/body>/i)[1]
  .replace(/<script[\s\S]*?<\/script>/gi, "");

function loadMain({ fetchImplementation } = {}) {
  document.body.innerHTML = bodyMarkup;

  Object.defineProperty(window, "location", {
    value: { href: "http://localhost/" },
    writable: true,
    configurable: true
  });

  const fetchMock = jest.fn(
    fetchImplementation ||
      (() =>
        Promise.resolve({
          json: () => Promise.resolve({ values: [] })
        }))
  );
  global.fetch = fetchMock;
  window.fetch = fetchMock;
  global.$ = $;
  global.jQuery = $;
  window.$ = $;
  window.jQuery = $;
  $.ajax = jest.fn();

  const context = vm.createContext({
    window,
    document,
    console,
    fetch: fetchMock,
    $,
    jQuery: $,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval
  });
  context.__coverage__ = global.__coverage__ || (global.__coverage__ = {});
  context.__mainSource = instrumentedMainSource;
  vm.runInContext("(0, eval)(__mainSource)", context);
  delete context.__mainSource;

  return {
    context,
    fetchMock,
    ajaxMock: $.ajax,
    location: window.location
  };
}

module.exports = { loadMain };

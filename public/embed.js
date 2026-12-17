(function () {
  var scriptOrigin = document.currentScript ? new URL(document.currentScript.src).origin : location.origin

  function addToShopifyCart(payload) {
    return fetch("/cart/add.js", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    }).then(function (res) {
      if (!res.ok) throw new Error("Cart error " + res.status)
      return { cartUrl: "/cart" }
    })
  }

  function mount(target, options) {
    options = options || {}
    var container = typeof target === "string" ? document.querySelector(target) : target
    var origin = options.origin || scriptOrigin

    var url = new URL(options.path || "/", origin)
    url.searchParams.set("embed", "1")
    url.searchParams.set("cart", "parent")
    url.searchParams.set("host", location.origin)
    if (options.configId) url.searchParams.set("config", options.configId)

    var iframe = document.createElement("iframe")
    iframe.src = url.toString()
    iframe.title = "Product configurator"
    iframe.allow = "clipboard-write"
    iframe.style.cssText = "width:100%;border:0;display:block;height:" + (options.height || 760) + "px"
    container.appendChild(iframe)

    var ready = false
    var queue = []
    var waiting = {}

    function send(message) {
      message.source = "tent-configurator"
      if (!ready) return queue.push(message)
      iframe.contentWindow.postMessage(message, origin)
    }

    function onMessage(e) {
      if (e.origin !== origin || e.source !== iframe.contentWindow) return
      var data = e.data
      if (!data || data.source !== "tent-configurator") return

      if (data.type === "ready") {
        ready = true
        queue.splice(0).forEach(send)
        if (options.onReady) options.onReady()
      }

      if (data.type === "priceChanged" && options.onPriceChange) {
        options.onPriceChange(data.quote, data.variantId)
      }

      if (data.type === "addToCart") {
        var addToCart = options.onAddToCart || addToShopifyCart
        Promise.resolve()
          .then(function () {
            return addToCart(data.payload, data.configurationId)
          })
          .then(function (result) {
            send({ type: "cartResult", requestId: data.requestId, ok: true, cartUrl: result && result.cartUrl })
          })
          .catch(function (err) {
            send({ type: "cartResult", requestId: data.requestId, ok: false, error: err.message })
          })
      }

      if (data.type === "configuration" && waiting[data.requestId]) {
        waiting[data.requestId](data.configuration)
        delete waiting[data.requestId]
      }
    }

    window.addEventListener("message", onMessage)

    return {
      iframe: iframe,
      setConfiguration: function (configuration) {
        send({ type: "setConfiguration", configuration: configuration })
      },
      getConfiguration: function () {
        var requestId = String(Date.now()) + Math.random()
        return new Promise(function (resolve) {
          waiting[requestId] = resolve
          send({ type: "getConfiguration", requestId: requestId })
        })
      },
      destroy: function () {
        window.removeEventListener("message", onMessage)
        iframe.remove()
      },
    }
  }

  window.TentConfigurator = { mount: mount }
})()

(function () {
  "use strict";

  var listings = window.SASK_LISTINGS || [];
  var categories = window.SASK_CATEGORIES || ["All"];
  var regions = window.SASK_REGIONS || ["All"];
  var replies = window.SASK_SELLER_REPLIES || ["Can't come to the phone. Try the coffee can."];

  var cousinState = {
    active: false,
    tier: "",
    code: "",
    rate: 0
  };

  var els = {
    grid: document.getElementById("listings"),
    search: document.getElementById("search"),
    category: document.getElementById("category"),
    region: document.getElementById("region"),
    count: document.getElementById("result-count"),
    cousinBanner: document.getElementById("cousin-banner"),
    relatedForm: document.getElementById("related-form"),
    scan: document.getElementById("scan"),
    scanText: document.getElementById("scan-text"),
    scanBar: document.getElementById("scan-bar-fill"),
    relatedResult: document.getElementById("related-result"),
    msgModal: document.getElementById("msg-modal"),
    msgTitle: document.getElementById("msg-title"),
    msgBody: document.getElementById("msg-body"),
    msgReply: document.getElementById("msg-reply"),
    cousinModal: document.getElementById("cousin-modal"),
    cousinForm: document.getElementById("cousin-form"),
    cousinResult: document.getElementById("cousin-result")
  };

  function money(n) {
    if (n === 0) return "FREE";
    return "$" + n.toFixed(n % 1 ? 2 : 0);
  }

  function hashString(str) {
    var h = 2166136261;
    var i;
    for (i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function fillSelect(select, values) {
    select.innerHTML = values
      .map(function (v) {
        return "<option value=\"" + v + "\">" + v + "</option>";
      })
      .join("");
  }

  function cousinPrice(price) {
    if (!cousinState.active || cousinState.rate <= 0 || price === 0) return price;
    return Math.max(0, Math.round(price * (1 - cousinState.rate)));
  }

  function filtered() {
    var q = (els.search.value || "").trim().toLowerCase();
    var cat = els.category.value;
    var region = els.region.value;
    return listings.filter(function (item) {
      if (cat !== "All" && item.category !== cat) return false;
      if (region !== "All" && item.region !== region) return false;
      if (!q) return true;
      var hay = [item.title, item.town, item.region, item.category, item.seller, item.blurb, item.trade]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderListings() {
    var items = filtered();
    els.count.textContent =
      items.length +
      " fake listing" +
      (items.length === 1 ? "" : "s") +
      " on the Society board. Nothing here is actually for sale.";

    if (!items.length) {
      els.grid.innerHTML =
        "<div class=\"empty\">No odds or ends match that. Try 'gopher', 'Moose Jaw', or clear the filters. The Society is weird, not infinite.</div>";
      return;
    }

    els.grid.innerHTML = items
      .map(function (item) {
        var discounted = cousinPrice(item.price);
        var priceHtml;
        if (cousinState.active && cousinState.rate > 0 && item.price > 0) {
          priceHtml =
            "<span class=\"price was\">" +
            money(item.price) +
            "</span>" +
            "<span class=\"price\">" +
            money(discounted) +
            "</span>" +
            "<span class=\"cousin-tag\">cousin price</span>";
        } else {
          priceHtml = "<span class=\"price\">" + money(item.price) + "</span>";
        }
        var photoHtml;
        if (item.photo) {
          photoHtml =
            "<img class=\"card-photo\" src=\"" +
            item.photo +
            "\" alt=\"" +
            item.title.replace(/\"/g, "&quot;") +
            "\" loading=\"lazy\" width=\"800\" height=\"600\">";
        } else {
          photoHtml =
            "<div class=\"photo-soon\" role=\"img\" aria-label=\"Photo coming soon\">" +
            "<span>Photo coming soon</span>" +
            "<small>My cousin has the camera.</small>" +
            "</div>";
        }
        return (
          "<article class=\"card\" id=\"" +
          item.id +
          "\">" +
          photoHtml +
          "<div class=\"card-top\">" +
          "<div class=\"emoji\" aria-hidden=\"true\">" +
          item.emoji +
          "</div>" +
          "<div>" +
          "<h3>" +
          item.title +
          "</h3>" +
          "<p class=\"meta\">" +
          item.town +
          ", SK · " +
          item.region +
          " · " +
          item.category +
          " · seller: " +
          item.seller +
          "</p>" +
          "</div></div>" +
          "<div class=\"price-row\">" +
          priceHtml +
          "<span class=\"trade\">" +
          item.trade +
          "</span></div>" +
          "<p class=\"blurb clamp\">" +
          item.blurb +
          "</p>" +
          "<button type=\"button\" class=\"more-btn\" data-more=\"" +
          item.id +
          "\">Read the whole ad</button>" +
          "<button type=\"button\" class=\"btn\" data-message=\"" +
          item.id +
          "\">Message seller</button>" +
          "</article>"
        );
      })
      .join("");

    els.grid.querySelectorAll(".card").forEach(function (card) {
      var blurb = card.querySelector(".blurb");
      var more = card.querySelector("[data-more]");
      if (blurb && more && blurb.scrollHeight <= blurb.clientHeight + 2) {
        blurb.classList.remove("clamp");
        more.remove();
      }
    });
  }

  function openModal(modal) {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal(modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function findListing(id) {
    var i;
    for (i = 0; i < listings.length; i += 1) {
      if (listings[i].id === id) return listings[i];
    }
    return null;
  }

  function messageSeller(id) {
    var item = findListing(id);
    if (!item) return;
    var reply = replies[hashString(item.id + item.seller) % replies.length];
    els.msgTitle.textContent = "Message " + item.seller;
    els.msgBody.textContent =
      "Re: " + item.title + " in " + item.town + ". This inbox is fake. Your message will not be sent anywhere.";
    els.msgReply.hidden = true;
    els.msgReply.textContent = "";
    els.msgModal.dataset.reply = reply;
    openModal(els.msgModal);
  }

  var relatedTiers = [
    {
      title: "Not related — go get married",
      detail: "The Society scanned 14 rural municipalities and found zero shared hotdish recipes. You may hold hands at the rink."
    },
    {
      title: "Probably not related, unless you count the Co-op",
      detail: "You both bought milk in the same decade. In Saskatchewan that is basically a handshake, not a family tree."
    },
    {
      title: "Third cousins, legally fine, socially awkward at Christmas",
      detail: "Same great-grandma's cabbage-roll pan showed up in both attics. Sit at opposite ends of the table and pass the napkins."
    },
    {
      title: "Second cousins. Wave from the other picnic table.",
      detail: "Close enough that someone will say 'you have your uncle's ears.' Far enough that the wedding DJ will still play the song."
    },
    {
      title: "First cousins. The Society recommends a board game instead.",
      detail: "Shared grandma energy is off the charts. Trade listings if you must. Do not share a last name on a mailbox."
    },
    {
      title: "Same grandma. Abort.",
      detail: "The family tree is a wreath. Church supper seating charts cannot save you. Please enjoy a cousin discount and a separate vehicle home."
    },
    {
      title: "You might be the same person in two bunnyhugs",
      detail: "Hometowns match, church supper matches, and both of you typed like someone hiding from chores. Seek a mirror, not a date."
    }
  ];

  var rms = [
    "RM of Lost Mitten No. 12",
    "RM of Unmarked Gravel No. 88",
    "RM of Extra Cousin No. 3",
    "RM of Blinking 12:00 No. 41",
    "RM of Coffee Can Cash No. 7",
    "RM of Almost Eyebrow No. 19",
    "RM of Spare Lids No. 64",
    "RM of Gumbo Forever No. 2",
    "RM of Rink Parking No. 55",
    "RM of One Good Ski No. 90",
    "RM of Church Basement No. 16",
    "RM of Block Heater Hope No. 28",
    "RM of Gopher Counsel No. 71",
    "RM of Quonset Records No. 1"
  ];

  function normalize(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function runRelatedScan(event) {
    event.preventDefault();
    var nameA = normalize(document.getElementById("name-a").value);
    var nameB = normalize(document.getElementById("name-b").value);
    var townA = normalize(document.getElementById("town-a").value);
    var townB = normalize(document.getElementById("town-b").value);
    var grandma = normalize(document.getElementById("grandma").value);
    var supper = normalize(document.getElementById("supper").value);

    if (!nameA || !nameB) {
      els.relatedResult.classList.add("show");
      els.relatedResult.innerHTML =
        "<h3>Need two names</h3><p>The Society cannot scan a family tree with one mitten. Fill in both names. Still a joke. Still no real data.</p>";
      return;
    }

    var key = [nameA, nameB].sort().join("|") + "|" + townA + "|" + townB + "|" + grandma + "|" + supper;
    var h = hashString(key);
    var tier = relatedTiers[h % relatedTiers.length];

    if (nameA === nameB && townA && townA === townB) {
      tier = relatedTiers[6];
    } else if (grandma && grandma.length > 2 && h % 5 === 0) {
      tier = relatedTiers[5];
    }

    els.relatedResult.classList.remove("show");
    els.scan.classList.add("active");
    els.scanBar.style.width = "0%";

    var step = 0;
    var timer = setInterval(function () {
      step += 1;
      els.scanText.textContent = "Scanning family trees across " + rms[step - 1] + "…";
      els.scanBar.style.width = Math.round((step / rms.length) * 100) + "%";
      if (step >= rms.length) {
        clearInterval(timer);
        els.scanText.textContent = "Scan complete. 14 rural municipalities. 0 real records. 1 dramatic result.";
        els.relatedResult.classList.add("show");
        els.relatedResult.innerHTML =
          "<h3>" +
          tier.title +
          "</h3><p>" +
          tier.detail +
          "</p><p class=\"help\">Joke result only. Same inputs give the same answer. Nothing is saved or sent.</p>";
        var top = els.relatedResult.getBoundingClientRect().top + window.scrollY - 12;
        window.scrollTo(0, top);
      }
    }, 180);
  }

  var cousinTiers = [
    { id: "first", label: "First cousin", rate: 0.15, code: "COUZ15" },
    { id: "second", label: "Second cousin", rate: 0.1, code: "SECOND-COUZ" },
    { id: "think", label: "We think you're a cousin", rate: 0.05, code: "WE-THINK-COUZ" },
    { id: "no", label: "Kissin' cousins? Society says no", rate: 0, code: "KISSIN-COUZ-NO" }
  ];

  function applyCousin(tier) {
    cousinState.active = true;
    cousinState.tier = tier.label;
    cousinState.code = tier.code;
    cousinState.rate = tier.rate;
    els.cousinBanner.classList.add("show");
    if (tier.rate > 0) {
      els.cousinBanner.textContent =
        "Cousin discount active: " +
        tier.label +
        " · code " +
        tier.code +
        " · " +
        Math.round(tier.rate * 100) +
        "% off fake prices. Still not a real store.";
    } else {
      els.cousinBanner.textContent =
        "Verification complete: " +
        tier.label +
        ". Code " +
        tier.code +
        " issued. Discount: none. Dignity: questionable. Listings unchanged.";
    }
    renderListings();
  }

  function runCousinCheck(event) {
    event.preventDefault();
    var uncle = normalize(document.getElementById("uncle").value);
    var rolls = normalize(document.getElementById("cabbage").value);
    var coop = normalize(document.getElementById("coop").value);
    if (!uncle || !rolls || !coop) {
      els.cousinResult.hidden = false;
      els.cousinResult.innerHTML =
        "<p>The Society needs all three answers. Cousins do not get to skip the cabbage-roll question.</p>";
      return;
    }
    var h = hashString(uncle + "|" + rolls + "|" + coop);
    var tier = cousinTiers[h % cousinTiers.length];
    if (uncle.indexOf("darryl") !== -1 || uncle.indexOf("everyone") !== -1) {
      tier = cousinTiers[0];
    }
    applyCousin(tier);
    els.cousinResult.hidden = false;
    els.cousinResult.innerHTML =
      "<p><strong>" +
      tier.label +
      "</strong></p>" +
      "<div class=\"coupon\">" +
      tier.code +
      "</div>" +
      "<p>" +
      (tier.rate
        ? "Show this code to nobody, because nobody is selling anything. Fake prices on the board now wear a cousin-price tag."
        : "No discount. The Society still respects your honesty, or your uncle's reputation.") +
      "</p>";
  }

  fillSelect(els.category, categories);
  fillSelect(els.region, regions);
  renderListings();

  if (location.hash) {
    var hashTarget = document.querySelector(location.hash);
    if (hashTarget) hashTarget.scrollIntoView();
  }

  els.search.addEventListener("input", renderListings);
  els.category.addEventListener("change", renderListings);
  els.region.addEventListener("change", renderListings);

  els.grid.addEventListener("click", function (event) {
    var more = event.target.closest("[data-more]");
    if (more) {
      var card = more.closest(".card");
      var blurb = card && card.querySelector(".blurb");
      if (blurb) blurb.classList.remove("clamp");
      more.remove();
      return;
    }
    var btn = event.target.closest("[data-message]");
    if (btn) messageSeller(btn.getAttribute("data-message"));
  });

  document.getElementById("msg-send").addEventListener("click", function () {
    els.msgReply.hidden = false;
    els.msgReply.textContent = "Seller reply: " + (els.msgModal.dataset.reply || replies[0]);
  });

  document.getElementById("open-cousin").addEventListener("click", function () {
    els.cousinResult.hidden = true;
    openModal(els.cousinModal);
  });

  document.querySelectorAll("[data-close]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeModal(document.getElementById(btn.getAttribute("data-close")));
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal(els.msgModal);
      closeModal(els.cousinModal);
    }
  });

  els.relatedForm.addEventListener("submit", runRelatedScan);
  els.cousinForm.addEventListener("submit", runCousinCheck);
})();

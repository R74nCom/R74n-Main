if (!String.prototype.replaceAll) {
	String.prototype.replaceAll = function(str, newStr){
		if (Object.prototype.toString.call(str).toLowerCase() === '[object regexp]') {
			return this.replace(str, newStr);
		}
		return this.replace(new RegExp(str, 'g'), newStr);
	};
};

if (!window.urlParams) {
	window.urlParams = new URLSearchParams(window.location.search);
}
{
	let trueParams = {"yes":true, "true":true, "enabled":true, "1":true, "on":true};
	let falseParams = {"no":true, "false":true, "disabled":true, "0":true, "off":true};

	urlParams.isTrue = (key) => trueParams[urlParams.get(key)] || false;
	urlParams.isFalse = (key) => falseParams[urlParams.get(key)] || false;
}

const LSPrefix = "R74nMain-";
class R74nClass {
	constructor() {
		this.R74n = () => {console.log("R74n")}
		this.start = new Date();
		this.state = {};
	}
	get(key) {
		return localStorage.getItem(LSPrefix+key);
	}
	set(key, value) {
		return localStorage.setItem(LSPrefix+key, value);
	}
	add(key, value) {
		var old = this.get(key);
		if (!old) { return this.set(key,value); }
		if (isNaN(parseFloat(old))) {
			try {
				var parsed = JSON.parse(old);
				if (Array.isArray(parsed)) {
					parsed.push(value);
					return this.set(key, JSON.stringify(parsed));
				}
			}
			catch { return this.set(key, old+value); }
		}
		return this.set(key, parseFloat(old)+value);
	}
	del(key) {
		return localStorage.removeItem(LSPrefix+key);
	}
	keys() {
		return listLS(LSPrefix);
	}
	has(key) {
		return localStorage.hasOwnProperty(LSPrefix+key);
	}
	home() {
		location.href = "https://r74n.com/";
	}
	DB(name, then) {
		const DBOpenRequest = window.indexedDB.open(LSPrefix+name, 1);

		DBOpenRequest.onerror = (event) => {
			console.log("Database error: ", event);
			alert("Error loading data. Try refreshing?")
		};

		DBOpenRequest.onupgradeneeded = (event) => {
			const db = event.target.result;
			db.onerror = (event) => {
				console.log("Database error: ", event);
				alert("Error loading data. Try refreshing?")
			};

			const objectStore = db.createObjectStore("jsonStore", {
				keyPath: "key",
			});
			objectStore.createIndex("json", "json", { unique: false });

			// console.log(objectStore);
		}

		DBOpenRequest.onsuccess = (event) => {
			const db = DBOpenRequest.result;
			let newDB = {};

			newDB.write = (data) => {
				const transaction = db.transaction(["jsonStore"], "readwrite");
				const store = transaction.objectStore("jsonStore");
				store.put({
					key: 1,
					json: JSON.stringify(data),
				});
			}
			newDB.read = (then) => {
				const transaction = db.transaction(["jsonStore"], "readwrite");
				const store = transaction.objectStore("jsonStore");
				const objectStoreRequest = store.get(1);
				objectStoreRequest.onsuccess = (event) => {
					const myRecord = objectStoreRequest.result;
					// console.log(myRecord);
					if (!myRecord) return;
					if (then) then(JSON.parse(myRecord.json));
				}
			}
			newDB.clear = (then) => {
				const transaction = db.transaction(["jsonStore"], "readwrite");
				const store = transaction.objectStore("jsonStore");
				const objectStoreRequest = store.delete(1);
				objectStoreRequest.onsuccess = (event) => {
					const myRecord = objectStoreRequest.result;
					// console.log(myRecord);
					if (then) then();
				}
			}

			if (then) then(newDB);
		};

		/*
		let db;
		function init(_db) {
			db = _db;
		}

		R74n.DB("Testing7", (db) => {
			init(db);
		})

		db.write({test: 123});
		db.read(data => {
			console.log(data);
		});
		*/

	}
}

let oldR74n = window.R74n;
window.R74n = new R74nClass();
if (oldR74n !== undefined) {
	for (let key in oldR74n) {
		window.R74n[key] = oldR74n[key];
	}
}

function listLS(prefix) {
	prefix = prefix || "";
	var keys = [];
	for (var i = 0; i < localStorage.length; i++) {
		if (localStorage.key(i).startsWith(prefix)) {
			keys.push(localStorage.key(i).replace(prefix,""));
		}
	}
	return keys;
}

function getJSON(url) {
    var Httpreq = new XMLHttpRequest();
    Httpreq.open("GET",url,false);
    Httpreq.send(null);
    return JSON.parse(Httpreq.responseText);
}

function schemaDate(date) {
	return date.toISOString().split('T')[0];
}
function addSchema(schema,id) {
	var structuredDataText = JSON.stringify(schema);
	if (document.getElementById(id)) {
		document.getElementById(id).remove();
	}
	const script = document.createElement('script');
	script.setAttribute('type', 'application/ld+json');
	script.textContent = structuredDataText;
	script.id = id;
	document.head.appendChild(script);
}

if (!window.choose) {
	window.choose = function(array) {
		return array[Math.floor(Math.random() * array.length)];
	}
}
if (!window.randRange) {
	window.randRange = function(min, max) {
		min = Math.ceil(min);
		max = Math.floor(max);
		return Math.floor(Math.random() * (max - min + 1)) + min;
	}
}

function playSound(url) {
	var audio = new Audio(url);
	audio.play();
}

window.submitContactForm = function(form) {
	let req = new FormData(form);
	if (window.navigator) {
      req.append("appVersion", window.navigator.appVersion || "");
      req.append("lang", window.navigator.language || "");
    }
	let response = form.querySelector(".response");
	if (!response) {
		response = document.createElement("p");
		form.appendChild(response);
	}
    response.style.display = "block";
    response.innerText = "Submitting...";

	fetch("https://formsubmit.co/ajax/contact@r74n.com", {
      method: "POST",
      body: req
    })
      .then(response => response.json())
      .then(data => {
        response.innerText = data.message;
        if (data.success) form.reset();
      })
      .catch(error => response.innerText = error);
	
	return false;
}


// Global URL Params
if (this.location.search) {
	let shareURLs = {
		archive: "https://web.archive.org/save/[URL]",
		reddit: "https://www.reddit.com/submit?url=[URL]&title=[TITLE]",
		pin: "https://www.pinterest.com/pin/create/button/?url=[URL]&media=&description=[TITLE]",
	}
	for (let key in shareURLs) {
		if (urlParams.has(key)) {
			let url = shareURLs[key];
			url = url.replace(/\[URL\]/, encodeURIComponent(location.href));
			url = url.replace(/\[TITLE\]/, encodeURIComponent(document.title));
			this.location.href = url;
			break;
		}
	}
	if (urlParams.has("print")) window.print();
}


if (!window.getCookie) {
	window.getCookie = function (name) {const cookieString = document.cookie;const cookies = cookieString.split(';');for (let i = 0; i < cookies.length; i++) {let cookie = cookies[i].trim();if (cookie.startsWith(name + '=')) {return cookie.substring(name.length + 1);}}return null;}
}

if (!location.host) {
	R74n.state.file = true;
	if (location.href && location.href.match(/\/(R74n-Main|R74n)\//i)) {
		R74n.state.main = true;
		R74n.state.fileMain = true;
		R74n.state.official = true;
	}
}
if (location.host === "r74n.com") {
	R74n.state.main = true;
	R74n.state.official = true;
}
else if (location.href && location.href.match(/^https?:\/\/(?:[^\/]+\.)?r74n\.com(?:\/.+)?/i)) {
	R74n.state.official = true;
}

if (R74n.state.file) { //Fix relative URLs for local files
	[...document.querySelectorAll("meta, link")].forEach(a => {
		if (!a) return;

		if (a.hasAttribute("content") && a.getAttribute("content").startsWith("/")) {
			a.setAttribute("content", "https://r74n.com" + a.getAttribute("content"));
		}
		if (a.hasAttribute("href") && a.getAttribute("href").startsWith("/")) {
			a.setAttribute("href", "https://r74n.com" + a.getAttribute("href"));
		}
	});

	if (R74n.state.fileMain) {
		window.addEventListener("load", () => {
			// location.href.replace(/.+\/(R74n-Main|R74n)\//, "https://r74n.com/");

			[...document.querySelectorAll("a")].forEach(a => {
				if (!a || !a.href || a.href.includes(".")) return;

				let href = a.href;
				let qual = href.match(/[#?].{0,}/);
				if (qual) {
					href = href.replace(qual, "");
					qual = qual[0];
				}
				
				if (href === "file:///") href = location.href.split(/\/(R74n-Main|R74n)\//).slice(0,2).join("/") + "/index.html";
				else if (href.endsWith("/")) href += "index.html";
				else href += ".html";
				if (qual) href += qual;
				a.href = href;
			});
		})
	}
}

if (R74n.state.main) { //Track visited projects

}

R74n.state.mobile = false;
if (window.navigator) {
	if (['iPad Simulator','iPhone Simulator','iPod Simulator','iPad','iPhone','iPod'].includes(navigator.platform) || (navigator.userAgent.includes("Mac") && "ontouchend" in document)) {
		R74n.state.mobile = true;
		R74n.state.ios = true;
	}
	if (navigator.userAgentData) {
		if (navigator.userAgentData.mobile) R74n.state.mobile = true;
		if (navigator.userAgentData.platform) R74n.state.platform = navigator.userAgentData.platform;
	}
	else {
		(function(a){if(/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino|android|ipad|playbook|silk/i.test(a)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0,4))) R74n.state.mobile = true;})(navigator.userAgent||navigator.vendor||window.opera);
	}
	if (navigator.userAgent) {
		let agent = navigator.userAgent.toLowerCase();
		if (agent.match(/chrome/)) R74n.state.browser = "chrome";
		else if (agent.match(/safari/) && navigator.vendor && navigator.vendor.match(/Apple Computer/)) R74n.state.browser = "safari";
		else if (agent.match(/firefox/)) R74n.state.browser = "firefox";
	}
}

if (window.self != window.top) {
	R74n.state.embedded = true;
	this.document.body.classList.add("embedded")
}


/*R74n Observer
  Don't worry, I'm harmless!*/
if (document.referrer) {
	if (document.referrer.indexOf("r74n.") === -1) {
		const refdomain = document.referrer.replace(/^https?:\/\//g, "").replace(/^www\./g, "").replace(/\/$/g, "");
		document.cookie = "R74nRef="+refdomain+";max-age=86400;path=/;domain=r74n.com";
		if (refdomain === "neal.fun") document.cookie = "R74nRefLocal=sandboxels.r74n.com;max-age=86400;path=/;domain=r74n.com";
	}
	else {
		const refpath = document.referrer.replace(/^https?:\/\//g, "").replace(/^www\./g, "").replace(/\/$/g, "");
		document.cookie = "R74nRefLocal="+refpath+";max-age=86400;path=/;domain=r74n.com";
	}
}
if (location.href) {
	// if ((/^(?:https?:\/\/)?(?:www\.)?r74n\.com\/.+$/i).test(location.href)) { //is main URL

	if (R74n.state.fileMain) {
		// file:///Users/ryan/Desktop/HTML/R74n-Main/mini/cost.html
		R74n.state.path = "/" + location.href.split(/\/(?:R74n-Main|R74n)\//i)[1];
	}
	else if ((R74n.state.main || location.hostname === "127.0.0.1") && location.hostname) {
		// https://r74n.com/mini/cost
		R74n.state.path = location.pathname;
	}
	if (R74n.state.path) {
		R74n.state.path = R74n.state.path
			.replace(/[#?].{0,}/, "")
			.replace(/(\/index)?\.html$/, "")
			.replace(/\/$/, "")
			|| "/";
		;
	}
}

R74n.root = (R74n.state.main && !R74n.state.file) ? "/" : "https://r74n.com/";

window.addEventListener("load",function(){

if (!R74n.state.file || R74n.state.main) {
	// Open external links in new tab
	[...document.getElementsByTagName("a")].forEach(a => {
		if (a && a.href) {
			if (!a.hasAttribute("target") && ((a.href.startsWith("http") && !a.href.match(/^https?:\/\/(?:[^\/]+\.)?r74n\.com(?:\/.+)?/i)) || a.href.match(/^mailto:/))) {
				a.setAttribute("target","_blank");
			}
			if (a.classList.contains("dialog")) {
				a.addEventListener("click", e => {
					if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
					e.preventDefault();
					R74n.dialogFile(a.href, a.getAttribute("title") || undefined);
				});
				return;
			}
			const matchForm = a.href.match(/docs\.google\.com\/forms\/(?:d\/)?(?:e\/)?([\w\-]+)/);
			if (matchForm) a.addEventListener("click", (e) => {
				if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
				e.preventDefault();
				const id = matchForm[1];
				let dialog = R74n.dialog(id, {
					title: "Form",
					wide: true
				});
				let content = dialog.querySelector(".globalDialogContent");
				content.innerHTML = `<div><iframe src="${a.href + (a.href.includes("?") ? "&" : "?")}embedded=true" width="${Math.min(window.innerWidth, 640)}" height="${window.innerHeight - 200}" frameborder="0" marginheight="0" marginwidth="0">Loading…</iframe><p>Not loading? <a class="relocate" target="_blank">Tap to relocate</a></p></div>`;
				content.querySelector("a.relocate").href = a.href;
				content.querySelector("a.relocate").onclick = (e) => {
					R74n.closeDialog(id);
				};
			})
		}
	});
}

let _pageHeader = document.querySelector("body header:first-child");
if (_pageHeader && _pageHeader.style.display !== "none") {
	if (R74n.header === null) {
		_pageHeader.style.display = "none";
	}
	else R74n.state.header = true;
}
let _pageFooter = document.querySelector("body > footer");
if (_pageFooter) {
	R74n.state.footer = true;
}

if (document.body.classList.contains("spa")) {
	R74n.state.spa = true;
}

// Add footer when necessary
if (R74n.state.main && !R74n.state.footer && R74n.state.header && !R74n.state.spa && R74n.footer !== null) {
	document.body.insertAdjacentHTML("beforeend", `<footer><nav>
  <a href="${R74n.root}" style="color:#00ffff">More Projects</a>
  <a href="${R74n.root}contact">Contact</a>
  <a href="${R74n.root}privacy">Privacy</a>
  <a href="${R74n.root}ai">#NoAI</a>
</nav></footer>`);
}

// Add R74n schema
this.document.head.insertAdjacentHTML("beforeend", `<script type="application/ld+json">{"@context" : "http://schema.org","@type" : "Organization","name" : "R74n","url" : "https://r74n.com","sameAs" : ["https://twitter.com/R74nCom","https://twitter.com/CopyPasteDump","https://www.youtube.com/channel/UCzS6ufDfiDxbHVL001GwFeA"], "logo":"https://r74n.com/icons/favicon.png", "email":"contact@r74n.com"}</script>`);

// Console Watermark
console.log("%c WELCOME TO R74n ","position: absolute; top: 50%; right: 50%; transform: translate(50%,-50%); font-family: Arial; font-size: 3em; font-weight: 700; color: #00ffff; text-shadow: 1px 1px 1px #14c9c9, 1px 2px 1px #14c9c9, 1px 3px 1px #14c9c9, 1px 4px 1px #14c9c9, 1px 5px 1px #14c9c9, 1px 13px 6px rgba(16,16,16,0.4), 1px 22px 10px rgba(16,16,16,0.2), 1px 25px 35px rgba(16,16,16,0.2), 1px 30px 60px rgba(16,16,16,0.4);padding:10px")
console.log("You seem to be tech-oriented. You should join our Discord server.")

function callRue() {
	if (typeof Rue === "undefined" && !document.getElementById("rueScript")) {
		console.log("Calling Rue...")
		document.body.insertAdjacentHTML("beforeend", `<div style="position:absolute;top:1em;right:1em;padding-right:1em;padding-left:1em;display:block;text-align:center;border:solid white;background:rgb(107, 107, 107);border-radius:100px;height:2em;line-height:2em;width:10em;cursor:pointer" id="rueCallerBox" onclick="this.style.display='none'">☎️ Calling Rue...</div>`);
		var script = document.createElement("script");
		script.id = "rueScript";
		script.onload = function() {
			document.getElementById("rueCallerBox").remove();
			var rueHasLoaded = setInterval(function() {
				if (typeof Rue !== "undefined") {
					clearInterval(rueHasLoaded);
					document.getElementById("rueInput").focus();
					Rue.blink();
					Rue.say("Hello! Type in certain commands to make me do things.");
				}
			}, 10);
		}
		script.onerror = function() {
			console.log("Rue failed to load!");
			document.getElementById("rueCallerBox").innerHTML = "❌ Rue failed to load!";
			setTimeout(function() {
				document.getElementById("rueCallerBox").remove();
			}, 2000);
		}
		script.src = "https://r74n.com/rue/rue.js";
		document.head.appendChild(script);
	}
	else {
		console.log("Rue is already here!");
	}
}
if (urlParams.get("rue") && urlParams.get("rue") !== "false" && urlParams.get("rue") !== "off") {
	callRue();
}

// if metaKey + shift + E is pressed, add Rue script to the head
window.addEventListener("keydown", function(e) {
	if (e.shiftKey && (e.metaKey||e.ctrlKey) && e.key.toLowerCase() === "e") {
		callRue();
		e.preventDefault();
	}
});

R74nClass.prototype.closeDialog = function(id) {
	if (this.state.dialog === id) this.state.dialog = null;
	let dialog = document.getElementById("globalDialog-"+id);
	if (dialog) {
		dialog.classList.remove("open");
		document.documentElement.scrollTop = this.preDialogScroll;
	}
}

R74nClass.prototype.closeShare = function() {
	this.closeDialog("share");
}

R74n.sharePoints = {
	"twitter": {
		url: "https://twitter.com/intent/tweet?url=[URL]&text=[TEXT]&via=R74nCom&hashtags=[HASHTAG]",
		mobile: "twitter://post?message=[TEXT]%20[URL]"
	},
	"reddit": {
		url: "https://www.reddit.com/submit?url=[URL]&title=[TITLE]",
	},
	"tumblr": {
		url: "https://www.tumblr.com/widgets/share/tool?canonicalUrl=[URL]&title=[TITLE]&caption=[TEXT]&tags=[HASHTAG]",
	},
	"pinterest": {
		url: "https://pinterest.com/pin/create/link/?url=[URL]&description=[TEXT]%20-%20[TITLE]",
	},
	"threads": {
		url: "https://threads.net/intent/post?text=[TEXT]%20[URL]",
		mobile: "barcelona://create?text=[TEXT]%20[URL]"
	},
	"bluesky": {
		url: "https://bsky.app/intent/compose?text=[TEXT]%20[URL]",
		mobile: "bluesky://intent/compose?text=[TEXT]%20[URL]"
	},
	"mastodon": {
		url: "https://s2f.kytta.dev/?text=[TEXT]%20[URL]",
	},
	"whatsapp": {
		url: "https://web.whatsapp.com/send?text=[TEXT]%20[URL]",
		mobile: "whatsapp://send?text=[TEXT]%20[URL]"
	},
	"discord": {
		url: "https://discord.gg/R74n",
	},
	"hacker-news": {
		url: "https://news.ycombinator.com/submitlink?u=[URL]&t=[TITLE]",
	},
	"sms": {
		url: "sms:?&body=[TEXT]%20[URL]",
	},
	"email": {
		url: "mailto:?subject=[TITLE]&body=[TEXT]%20[URL]",
	},
	"clipboard-copy": {
		func: (btn) => {
			const type = "text/plain";
			const clipboardItemData = {
				[type]: R74n.state.share.text + " " + location.href,
			};
			const clipboardItem = new ClipboardItem(clipboardItemData);
			navigator.clipboard.write([clipboardItem]);
			btn.src = btn.src.replace("clipboard-copy", "success");
			setTimeout(() => {
				btn.src = btn.src.replace("success", "clipboard-copy");
			}, 2000);
		}
	},
	"native": {
		func: (btn) => {
			navigator.share({
				text: (R74n.state.share.text || document.title) + " " + location.href
			})
		}
	},
}

R74n.preDialogScroll = 0;

R74nClass.prototype.dialog = function(id, options = {}) {
	this.preDialogScroll = document.documentElement.scrollTop;
	let dialog = document.getElementById("globalDialog-"+id);
	this.state.dialog = id;
	if (dialog) {
		dialog.classList.add("open");
		if (dialog.getAttribute("data-init") !== "true") {
			let x = dialog.querySelector(".x");
			x.addEventListener("click", () => {
				this.closeDialog(id);
			})
		}
	}
	else {
		dialog = document.createElement("div");
		dialog.classList.add("globalDialog");
		if (options.wide) dialog.classList.add("wide");
		dialog.id = "globalDialog-"+id;

		let divparent = document.createElement("div");

		let div1 = document.createElement("div");
		if (options.home) {
			let spanHome = document.createElement("a");
			spanHome.innerHTML = `<img src="${this.root}icons/favicon.svg">`;
			spanHome.href = this.root;
			spanHome.title = "Home";
			spanHome.classList.add("globalDialogHome");
			div1.appendChild(spanHome);
		}
		let span1 = document.createElement("span");
		span1.innerText = options.title || "Notice...";
		span1.classList.add("globalDialogTitle");
		let span2 = document.createElement("span");
		let x = document.createElement("img");
		x.src = this.root + "doodle/x.gif";
		x.role = "button";
		x.alt = "X";
		x.classList.add("doodle");
		x.classList.add("globalDialogX");
		x.addEventListener("click", () => this.closeDialog(id));
		x.addEventListener("dragstart", (e) => {
			e.preventDefault();
			return false;
		});
		span2.appendChild(x);
		div1.appendChild(span1);
		div1.appendChild(span2);
		divparent.appendChild(div1);

		let div2 = document.createElement("div");
		div2.classList.add("globalDialogContent");
		divparent.appendChild(div2);

		if (options.footer) {
			let footer = document.createElement("div");
			footer.classList.add("globalDialogFooter");
			footer.innerHTML = `<div>
Follow us!
<a href="https://discord.gg/R74n"><img src="${this.root}shapes/png/share-buttons/discord.png" alt="Discord"></a>
<a href="https://www.youtube.com/@R74n"><img src="${this.root}shapes/png/share-buttons/youtube.png" alt="YouTube"></a>
<a href="https://www.tiktok.com/@r74n.com"><img src="${this.root}shapes/png/share-buttons/tiktok.png" alt="TikTok"></a>
<a href="https://instagram.com/r74ndev"><img src="${this.root}shapes/png/share-buttons/instagram.png" alt="Instagram"></a>
<a href="https://bsky.app/profile/r74n.com"><img src="${this.root}shapes/png/share-buttons/bluesky.png" alt="Bluesky"></a>
<a href="https://x.com/R74nCom"><img src="${this.root}shapes/png/share-buttons/twitter.png" alt="Twitter"></a>
</div>`;

			divparent.appendChild(footer);
		}

		dialog.appendChild(divparent);

		document.body.appendChild(dialog);
		dialog.classList.add("open");
	}
	if (dialog.getAttribute("data-init") !== "true") {
		dialog.addEventListener("click", (e) => {
			if (["A","BUTTON","INPUT","TEXTAREA","IMG"].includes(e.target.tagName)) {
				e.stopPropagation();
				e.stopImmediatePropagation();
				return false;
			}
			// if (e.target == dialog || e.target.parentNode == dialog) {}
			this.closeDialog(id);
		})
		document.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && this.state.dialog === id) {
				this.closeDialog(id);
			}
		})
		dialog.setAttribute("data-init", "true");
	}
	return dialog;
}

R74nClass.prototype.share = function(text, hashtag) {
	this.state.share = {
		text: text || document.title,
		hashtag: hashtag
	}
	// create share dialog if not exists
	// otherwise show it

	let dialog = this.dialog("share", {
		title: "Share..."
	});

	let content = dialog.querySelector(".globalDialogContent");
	content.innerHTML = "";
	let shareContent = document.createElement("div");
	shareContent.style.display = "block";
	for (let key in this.sharePoints) {
		if (key === "native" && !navigator.share) continue;

		let data = this.sharePoints[key];
		let a = document.createElement("a");
		let img = document.createElement("img");
		img.className = "doodle";
		img.src = this.root + "shapes/png/share-buttons/"+key+".png";
		img.alt = key;
		img.title = key;
		img.role = "button";
		if (data.url || data.mobile) {
			let url = data.url;
			if (data.mobile && this.state.mobile) url = data.mobile;
			if (url) {
				a.href = url
					.replace(/\[URL\]/g, location.href)
					.replace(/\[TEXT\]/g, encodeURIComponent(this.state.share.text || document.title))
					.replace(/\[TITLE\]/g, encodeURIComponent(this.state.share.title || document.title))
					.replace(/\[HASHTAG\]/g, encodeURIComponent(this.state.share.hashtag || ""))
					.replace(/:(\%20| )+-/g, "%20-");
				a.target = "_blank";
			}
		}
		if (data.func) {
			a.addEventListener("click", (e) => {
				data.func(e.target);
				return false;
			})
		}
		a.appendChild(img);
		shareContent.appendChild(a);
	}
	content.appendChild(shareContent);
}

R74nClass.prototype.newsletter = (email) => {
	window.open("https://news.r74n.com/subscribe?email="+encodeURIComponent(email), '_blank').focus();
}

R74nClass.prototype.dialogFile = (url, title) => {
	const id = (title || "file").toLowerCase();
	let dialog = R74n.dialog(id, {
		title: title,
		wide: true
	});
	let content = dialog.querySelector(".globalDialogContent");
	content.innerText = "Loading...";
	content.style.whiteSpace = "pre-wrap";
	content.style.textAlign = "left";
	content.style.paddingLeft = "50px";
	content.style.paddingRight = "50px";
	content.style.display = "block";
	fetch(url)
	.then((res) => res.text())
	.then((text) => {
		content.innerText = text;
		content.innerHTML = content.innerHTML.replace(/\|\|[^|]+\|\|/g, r => `<span class="dialogSpoiler">${r.slice(2,-2)}</span>`);
		content.querySelectorAll(".dialogSpoiler").forEach(span => {
			span.classList.add("clickable");
			let text = span.innerText;
			span.innerText = "[spoiler]";
			span.addEventListener("click", (e) => {
				span.innerText = text;
				span.classList.remove("clickable");
				span.classList.remove("dialogSpoiler");
				e.stopPropagation();
			})
		})
	})
	.catch((e) => console.error(e));
}

R74n.projects = [
	{
		name: "Sandboxels",
		url: "sandboxels/",
		image: "sandboxels/spotlight.jpg",
		update: "2026-11-20"
	},
	{
		name: "Infinite Chef",
		url: "cook/",
		image: "cook/spotlight.jpg"
	},
	{
		name: "GenTown",
		url: "gentown/",
		image: "gentown/spotlight.jpg",
		update: "2026-02-07"
	},
	{
		name: "wordslop",
		url: "mini/wordslop",
		image: "mini/spotlight-wordslop-face.png",
		release: "2026-05-24",
		update: "2026-09-27"
	},
	{
		name: "Human Tier List",
		url: "mini/humans",
		image: "mini/spotlight-humans-dark.png",
		release: "2026-10-09"
	},
	{
		name: "ProtoCog",
		url: "mini/protocog",
		image: "mini/spotlight-protocog.png",
		release: "2026-03-18"
	},
	{
		name: "Handwriting Personality",
		url: "mini/handwriting",
		image: "mini/spotlight-handwriting.png",
		release: "2026-01-16"
	},
	{
		name: "RageBait Simulator",
		url: "mini/ragebait",
		image: "mini/spotlight-ragebait.png",
		release: "2026-02-17"
	},
	{
		name: "What Are The Odds?",
		url: "mini/odds",
		image: "mini/spotlight-odds.png",
		release: "2026-01-03"
	},
	{
		name: "Every Ant on Earth",
		url: "ants/",
		image: "ants/spotlight.png"
	},
	{
		name: "Guess the PixelFlag",
		url: "pixelflags/guess",
		image: "pixelflags/spotlight.png"
	},
	{
		name: "Mix-Up!",
		url: "mix/",
		image: "mix/spotlight.png"
	},
	{
		name: "Costoflivingdle",
		url: "mini/cost",
		image: "mini/spotlight-cost.png",
		release: "2026-02-24"
	},
];

R74nClass.prototype.more = function() {
	let dialog = this.dialog("more", {
		title: "More games...",
		wide: true,
		home: true,
		footer: true
	});

	let content = dialog.querySelector(".globalDialogContent");

	content.innerHTML = `<div><div class="projectGallery"></div></div>`;
	let gallery = content.querySelector(".projectGallery");
	let current = "";
	let match = location.pathname.replace(/\.html/,"").replace(/\/+$/,"").match(/[a-z\-_\.]+$/g);
	if (match) current = match[0];

	for (let i = 0; i < this.projects.length; i++) {
		const data = this.projects[i];
		if (current === data.url.replace(/\.html/,"").replace(/\/+$/,"").match(/[^/]+$/g)[0]) continue;
		let a = document.createElement("a");
		a.href = (data.url.startsWith("http") ? "" : this.root) + data.url;
		a.innerText = data.name;
		a.style.backgroundImage = `url("${this.root}${data.image}")`;
		let date = data.update || data.release;
		if (date) {
			date = new Date(date);
			let diff = (new Date() - date) / 1000 / 60 / 60 / 24;
			if (diff < 30) { 
				a.classList.add("new");
				if (data.update) a.classList.add("update");
			}
		}
		gallery.appendChild(a);
	}

// 	gallery.insertAdjacentHTML("beforeend", `<span id="newsheader" class="alertheader">
//     The Grand Census begins NOW. <a href='https://docs.google.com/forms/d/e/1FAIpQLSdRmDyCkYCg3xjiEyj0E07Js9we1cBSep2EbioNZeNX6JWRDg/viewform?usp=dialog'>Fill out our form</a> to make your voice heard!
//   </span>`)
}

R74nClass.prototype.contact = function() {
	let dialog = this.dialog("more", {
		title: "Contact",
		// wide: true
	});

	const root = this.root;
	let content = dialog.querySelector(".globalDialogContent");
	
	let div = document.createElement("div");
	content.appendChild(div);

	let btnForm = document.createElement("a");
	btnForm.href = root + "contact?subject=" + encodeURIComponent(document.title.split(" - ")[0]);
	btnForm.innerText = "Contact Form";
	div.appendChild(btnForm);
}

if (urlParams.has("debug")) {
	let q = prompt("Debug");
	alert(eval(q));
}

if (urlParams.isFalse("ads")) {
	if (!R74n.state.file && !document.querySelector('link[rel="canonical"]')) {
		let link = document.createElement("link");
		link.rel = "canonical";
		link.href = location.href.replace(/[?&]ads=\w+/g,"");
		document.head.appendChild(link);
	}
}
else if (R74n.adpath) {
	window.ramp = window.ramp || {};
	window.ramp.que = window.ramp.que || [];
	window.ramp.passiveMode = true;

	let script = document.createElement("script");
	// script.setAttribute("data-cfasync","false");
	script.setAttribute("async",true);
	script.setAttribute("src","//cdn.intergient.com/1025803/77544/ramp.js");
	// script.setAttribute("crossorigin","anonymous");
	document.head.appendChild(script);

	window.ramp.que.push(()=>{
		ramp.spaNewPage(R74n.adpath);
		let footer = document.querySelector("body > footer");
		if (footer) footer.style.paddingBottom = "8em";
	})
}

});
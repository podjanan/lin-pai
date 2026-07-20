import { a as require_react, o as __toESM, t as require_jsx_runtime } from "../index.js";
//#region node_modules/html-to-image/es/util.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function resolveUrl(url, baseUrl) {
	if (url.match(/^[a-z]+:\/\//i)) return url;
	if (url.match(/^\/\//)) return window.location.protocol + url;
	if (url.match(/^[a-z]+:/i)) return url;
	const doc = document.implementation.createHTMLDocument();
	const base = doc.createElement("base");
	const a = doc.createElement("a");
	doc.head.appendChild(base);
	doc.body.appendChild(a);
	if (baseUrl) base.href = baseUrl;
	a.href = url;
	return a.href;
}
var uuid = (() => {
	let counter = 0;
	const random = () => `0000${(Math.random() * 36 ** 4 << 0).toString(36)}`.slice(-4);
	return () => {
		counter += 1;
		return `u${random()}${counter}`;
	};
})();
function toArray(arrayLike) {
	const arr = [];
	for (let i = 0, l = arrayLike.length; i < l; i++) arr.push(arrayLike[i]);
	return arr;
}
var styleProps = null;
function getStyleProperties(options = {}) {
	if (styleProps) return styleProps;
	if (options.includeStyleProperties) {
		styleProps = options.includeStyleProperties;
		return styleProps;
	}
	styleProps = toArray(window.getComputedStyle(document.documentElement));
	return styleProps;
}
function px(node, styleProperty) {
	const val = (node.ownerDocument.defaultView || window).getComputedStyle(node).getPropertyValue(styleProperty);
	return val ? parseFloat(val.replace("px", "")) : 0;
}
function getNodeWidth(node) {
	const leftBorder = px(node, "border-left-width");
	const rightBorder = px(node, "border-right-width");
	return node.clientWidth + leftBorder + rightBorder;
}
function getNodeHeight(node) {
	const topBorder = px(node, "border-top-width");
	const bottomBorder = px(node, "border-bottom-width");
	return node.clientHeight + topBorder + bottomBorder;
}
function getImageSize(targetNode, options = {}) {
	return {
		width: options.width || getNodeWidth(targetNode),
		height: options.height || getNodeHeight(targetNode)
	};
}
function getPixelRatio() {
	let ratio;
	let FINAL_PROCESS;
	try {
		FINAL_PROCESS = process;
	} catch (e) {}
	const val = FINAL_PROCESS && FINAL_PROCESS.env ? FINAL_PROCESS.env.devicePixelRatio : null;
	if (val) {
		ratio = parseInt(val, 10);
		if (Number.isNaN(ratio)) ratio = 1;
	}
	return ratio || window.devicePixelRatio || 1;
}
var canvasDimensionLimit = 16384;
function checkCanvasDimensions(canvas) {
	if (canvas.width > canvasDimensionLimit || canvas.height > canvasDimensionLimit) if (canvas.width > canvasDimensionLimit && canvas.height > canvasDimensionLimit) if (canvas.width > canvas.height) {
		canvas.height *= canvasDimensionLimit / canvas.width;
		canvas.width = canvasDimensionLimit;
	} else {
		canvas.width *= canvasDimensionLimit / canvas.height;
		canvas.height = canvasDimensionLimit;
	}
	else if (canvas.width > canvasDimensionLimit) {
		canvas.height *= canvasDimensionLimit / canvas.width;
		canvas.width = canvasDimensionLimit;
	} else {
		canvas.width *= canvasDimensionLimit / canvas.height;
		canvas.height = canvasDimensionLimit;
	}
}
function createImage(url) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			img.decode().then(() => {
				requestAnimationFrame(() => resolve(img));
			});
		};
		img.onerror = reject;
		img.crossOrigin = "anonymous";
		img.decoding = "async";
		img.src = url;
	});
}
async function svgToDataURL(svg) {
	return Promise.resolve().then(() => new XMLSerializer().serializeToString(svg)).then(encodeURIComponent).then((html) => `data:image/svg+xml;charset=utf-8,${html}`);
}
async function nodeToDataURL(node, width, height) {
	const xmlns = "http://www.w3.org/2000/svg";
	const svg = document.createElementNS(xmlns, "svg");
	const foreignObject = document.createElementNS(xmlns, "foreignObject");
	svg.setAttribute("width", `${width}`);
	svg.setAttribute("height", `${height}`);
	svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
	foreignObject.setAttribute("width", "100%");
	foreignObject.setAttribute("height", "100%");
	foreignObject.setAttribute("x", "0");
	foreignObject.setAttribute("y", "0");
	foreignObject.setAttribute("externalResourcesRequired", "true");
	svg.appendChild(foreignObject);
	foreignObject.appendChild(node);
	return svgToDataURL(svg);
}
var isInstanceOfElement = (node, instance) => {
	if (node instanceof instance) return true;
	const nodePrototype = Object.getPrototypeOf(node);
	if (nodePrototype === null) return false;
	return nodePrototype.constructor.name === instance.name || isInstanceOfElement(nodePrototype, instance);
};
//#endregion
//#region node_modules/html-to-image/es/clone-pseudos.js
function formatCSSText(style) {
	const content = style.getPropertyValue("content");
	return `${style.cssText} content: '${content.replace(/'|"/g, "")}';`;
}
function formatCSSProperties(style, options) {
	return getStyleProperties(options).map((name) => {
		return `${name}: ${style.getPropertyValue(name)}${style.getPropertyPriority(name) ? " !important" : ""};`;
	}).join(" ");
}
function getPseudoElementStyle(className, pseudo, style, options) {
	const selector = `.${className}:${pseudo}`;
	const cssText = style.cssText ? formatCSSText(style) : formatCSSProperties(style, options);
	return document.createTextNode(`${selector}{${cssText}}`);
}
function clonePseudoElement(nativeNode, clonedNode, pseudo, options) {
	const style = window.getComputedStyle(nativeNode, pseudo);
	const content = style.getPropertyValue("content");
	if (content === "" || content === "none") return;
	const className = uuid();
	try {
		clonedNode.className = `${clonedNode.className} ${className}`;
	} catch (err) {
		return;
	}
	const styleElement = document.createElement("style");
	styleElement.appendChild(getPseudoElementStyle(className, pseudo, style, options));
	clonedNode.appendChild(styleElement);
}
function clonePseudoElements(nativeNode, clonedNode, options) {
	clonePseudoElement(nativeNode, clonedNode, ":before", options);
	clonePseudoElement(nativeNode, clonedNode, ":after", options);
}
//#endregion
//#region node_modules/html-to-image/es/mimes.js
var WOFF = "application/font-woff";
var JPEG = "image/jpeg";
var mimes = {
	woff: WOFF,
	woff2: WOFF,
	ttf: "application/font-truetype",
	eot: "application/vnd.ms-fontobject",
	png: "image/png",
	jpg: JPEG,
	jpeg: JPEG,
	gif: "image/gif",
	tiff: "image/tiff",
	svg: "image/svg+xml",
	webp: "image/webp"
};
function getExtension(url) {
	const match = /\.([^./]*?)$/g.exec(url);
	return match ? match[1] : "";
}
function getMimeType(url) {
	return mimes[getExtension(url).toLowerCase()] || "";
}
//#endregion
//#region node_modules/html-to-image/es/dataurl.js
function getContentFromDataUrl(dataURL) {
	return dataURL.split(/,/)[1];
}
function isDataUrl(url) {
	return url.search(/^(data:)/) !== -1;
}
function makeDataUrl(content, mimeType) {
	return `data:${mimeType};base64,${content}`;
}
async function fetchAsDataURL(url, init, process) {
	const res = await fetch(url, init);
	if (res.status === 404) throw new Error(`Resource "${res.url}" not found`);
	const blob = await res.blob();
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = reject;
		reader.onloadend = () => {
			try {
				resolve(process({
					res,
					result: reader.result
				}));
			} catch (error) {
				reject(error);
			}
		};
		reader.readAsDataURL(blob);
	});
}
var cache = {};
function getCacheKey(url, contentType, includeQueryParams) {
	let key = url.replace(/\?.*/, "");
	if (includeQueryParams) key = url;
	if (/ttf|otf|eot|woff2?/i.test(key)) key = key.replace(/.*\//, "");
	return contentType ? `[${contentType}]${key}` : key;
}
async function resourceToDataURL(resourceUrl, contentType, options) {
	const cacheKey = getCacheKey(resourceUrl, contentType, options.includeQueryParams);
	if (cache[cacheKey] != null) return cache[cacheKey];
	if (options.cacheBust) resourceUrl += (/\?/.test(resourceUrl) ? "&" : "?") + (/* @__PURE__ */ new Date()).getTime();
	let dataURL;
	try {
		dataURL = makeDataUrl(await fetchAsDataURL(resourceUrl, options.fetchRequestInit, ({ res, result }) => {
			if (!contentType) contentType = res.headers.get("Content-Type") || "";
			return getContentFromDataUrl(result);
		}), contentType);
	} catch (error) {
		dataURL = options.imagePlaceholder || "";
		let msg = `Failed to fetch resource: ${resourceUrl}`;
		if (error) msg = typeof error === "string" ? error : error.message;
		if (msg) console.warn(msg);
	}
	cache[cacheKey] = dataURL;
	return dataURL;
}
//#endregion
//#region node_modules/html-to-image/es/clone-node.js
async function cloneCanvasElement(canvas) {
	const dataURL = canvas.toDataURL();
	if (dataURL === "data:,") return canvas.cloneNode(false);
	return createImage(dataURL);
}
async function cloneVideoElement(video, options) {
	if (video.currentSrc) {
		const canvas = document.createElement("canvas");
		const ctx = canvas.getContext("2d");
		canvas.width = video.clientWidth;
		canvas.height = video.clientHeight;
		ctx === null || ctx === void 0 || ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
		return createImage(canvas.toDataURL());
	}
	const poster = video.poster;
	return createImage(await resourceToDataURL(poster, getMimeType(poster), options));
}
async function cloneIFrameElement(iframe, options) {
	var _a;
	try {
		if ((_a = iframe === null || iframe === void 0 ? void 0 : iframe.contentDocument) === null || _a === void 0 ? void 0 : _a.body) return await cloneNode(iframe.contentDocument.body, options, true);
	} catch (_b) {}
	return iframe.cloneNode(false);
}
async function cloneSingleNode(node, options) {
	if (isInstanceOfElement(node, HTMLCanvasElement)) return cloneCanvasElement(node);
	if (isInstanceOfElement(node, HTMLVideoElement)) return cloneVideoElement(node, options);
	if (isInstanceOfElement(node, HTMLIFrameElement)) return cloneIFrameElement(node, options);
	return node.cloneNode(isSVGElement(node));
}
var isSlotElement = (node) => node.tagName != null && node.tagName.toUpperCase() === "SLOT";
var isSVGElement = (node) => node.tagName != null && node.tagName.toUpperCase() === "SVG";
async function cloneChildren(nativeNode, clonedNode, options) {
	var _a, _b;
	if (isSVGElement(clonedNode)) return clonedNode;
	let children = [];
	if (isSlotElement(nativeNode) && nativeNode.assignedNodes) children = toArray(nativeNode.assignedNodes());
	else if (isInstanceOfElement(nativeNode, HTMLIFrameElement) && ((_a = nativeNode.contentDocument) === null || _a === void 0 ? void 0 : _a.body)) children = toArray(nativeNode.contentDocument.body.childNodes);
	else children = toArray(((_b = nativeNode.shadowRoot) !== null && _b !== void 0 ? _b : nativeNode).childNodes);
	if (children.length === 0 || isInstanceOfElement(nativeNode, HTMLVideoElement)) return clonedNode;
	await children.reduce((deferred, child) => deferred.then(() => cloneNode(child, options)).then((clonedChild) => {
		if (clonedChild) clonedNode.appendChild(clonedChild);
	}), Promise.resolve());
	return clonedNode;
}
function cloneCSSStyle(nativeNode, clonedNode, options) {
	const targetStyle = clonedNode.style;
	if (!targetStyle) return;
	const sourceStyle = window.getComputedStyle(nativeNode);
	if (sourceStyle.cssText) {
		targetStyle.cssText = sourceStyle.cssText;
		targetStyle.transformOrigin = sourceStyle.transformOrigin;
	} else getStyleProperties(options).forEach((name) => {
		let value = sourceStyle.getPropertyValue(name);
		if (name === "font-size" && value.endsWith("px")) value = `${Math.floor(parseFloat(value.substring(0, value.length - 2))) - .1}px`;
		if (isInstanceOfElement(nativeNode, HTMLIFrameElement) && name === "display" && value === "inline") value = "block";
		if (name === "d" && clonedNode.getAttribute("d")) value = `path(${clonedNode.getAttribute("d")})`;
		targetStyle.setProperty(name, value, sourceStyle.getPropertyPriority(name));
	});
}
function cloneInputValue(nativeNode, clonedNode) {
	if (isInstanceOfElement(nativeNode, HTMLTextAreaElement)) clonedNode.innerHTML = nativeNode.value;
	if (isInstanceOfElement(nativeNode, HTMLInputElement)) clonedNode.setAttribute("value", nativeNode.value);
}
function cloneSelectValue(nativeNode, clonedNode) {
	if (isInstanceOfElement(nativeNode, HTMLSelectElement)) {
		const clonedSelect = clonedNode;
		const selectedOption = Array.from(clonedSelect.children).find((child) => nativeNode.value === child.getAttribute("value"));
		if (selectedOption) selectedOption.setAttribute("selected", "");
	}
}
function decorate(nativeNode, clonedNode, options) {
	if (isInstanceOfElement(clonedNode, Element)) {
		cloneCSSStyle(nativeNode, clonedNode, options);
		clonePseudoElements(nativeNode, clonedNode, options);
		cloneInputValue(nativeNode, clonedNode);
		cloneSelectValue(nativeNode, clonedNode);
	}
	return clonedNode;
}
async function ensureSVGSymbols(clone, options) {
	const uses = clone.querySelectorAll ? clone.querySelectorAll("use") : [];
	if (uses.length === 0) return clone;
	const processedDefs = {};
	for (let i = 0; i < uses.length; i++) {
		const id = uses[i].getAttribute("xlink:href");
		if (id) {
			const exist = clone.querySelector(id);
			const definition = document.querySelector(id);
			if (!exist && definition && !processedDefs[id]) processedDefs[id] = await cloneNode(definition, options, true);
		}
	}
	const nodes = Object.values(processedDefs);
	if (nodes.length) {
		const ns = "http://www.w3.org/1999/xhtml";
		const svg = document.createElementNS(ns, "svg");
		svg.setAttribute("xmlns", ns);
		svg.style.position = "absolute";
		svg.style.width = "0";
		svg.style.height = "0";
		svg.style.overflow = "hidden";
		svg.style.display = "none";
		const defs = document.createElementNS(ns, "defs");
		svg.appendChild(defs);
		for (let i = 0; i < nodes.length; i++) defs.appendChild(nodes[i]);
		clone.appendChild(svg);
	}
	return clone;
}
async function cloneNode(node, options, isRoot) {
	if (!isRoot && options.filter && !options.filter(node)) return null;
	return Promise.resolve(node).then((clonedNode) => cloneSingleNode(clonedNode, options)).then((clonedNode) => cloneChildren(node, clonedNode, options)).then((clonedNode) => decorate(node, clonedNode, options)).then((clonedNode) => ensureSVGSymbols(clonedNode, options));
}
//#endregion
//#region node_modules/html-to-image/es/embed-resources.js
var URL_REGEX = /url\((['"]?)([^'"]+?)\1\)/g;
var URL_WITH_FORMAT_REGEX = /url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g;
var FONT_SRC_REGEX = /src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;
function toRegex(url) {
	const escaped = url.replace(/([.*+?^${}()|\[\]\/\\])/g, "\\$1");
	return new RegExp(`(url\\(['"]?)(${escaped})(['"]?\\))`, "g");
}
function parseURLs(cssText) {
	const urls = [];
	cssText.replace(URL_REGEX, (raw, quotation, url) => {
		urls.push(url);
		return raw;
	});
	return urls.filter((url) => !isDataUrl(url));
}
async function embed(cssText, resourceURL, baseURL, options, getContentFromUrl) {
	try {
		const resolvedURL = baseURL ? resolveUrl(resourceURL, baseURL) : resourceURL;
		const contentType = getMimeType(resourceURL);
		let dataURL;
		if (getContentFromUrl) dataURL = makeDataUrl(await getContentFromUrl(resolvedURL), contentType);
		else dataURL = await resourceToDataURL(resolvedURL, contentType, options);
		return cssText.replace(toRegex(resourceURL), `$1${dataURL}$3`);
	} catch (error) {}
	return cssText;
}
function filterPreferredFontFormat(str, { preferredFontFormat }) {
	return !preferredFontFormat ? str : str.replace(FONT_SRC_REGEX, (match) => {
		while (true) {
			const [src, , format] = URL_WITH_FORMAT_REGEX.exec(match) || [];
			if (!format) return "";
			if (format === preferredFontFormat) return `src: ${src};`;
		}
	});
}
function shouldEmbed(url) {
	return url.search(URL_REGEX) !== -1;
}
async function embedResources(cssText, baseUrl, options) {
	if (!shouldEmbed(cssText)) return cssText;
	const filteredCSSText = filterPreferredFontFormat(cssText, options);
	return parseURLs(filteredCSSText).reduce((deferred, url) => deferred.then((css) => embed(css, url, baseUrl, options)), Promise.resolve(filteredCSSText));
}
//#endregion
//#region node_modules/html-to-image/es/embed-images.js
async function embedProp(propName, node, options) {
	var _a;
	const propValue = (_a = node.style) === null || _a === void 0 ? void 0 : _a.getPropertyValue(propName);
	if (propValue) {
		const cssString = await embedResources(propValue, null, options);
		node.style.setProperty(propName, cssString, node.style.getPropertyPriority(propName));
		return true;
	}
	return false;
}
async function embedBackground(clonedNode, options) {
	await embedProp("background", clonedNode, options) || await embedProp("background-image", clonedNode, options);
	await embedProp("mask", clonedNode, options) || await embedProp("-webkit-mask", clonedNode, options) || await embedProp("mask-image", clonedNode, options) || await embedProp("-webkit-mask-image", clonedNode, options);
}
async function embedImageNode(clonedNode, options) {
	const isImageElement = isInstanceOfElement(clonedNode, HTMLImageElement);
	if (!(isImageElement && !isDataUrl(clonedNode.src)) && !(isInstanceOfElement(clonedNode, SVGImageElement) && !isDataUrl(clonedNode.href.baseVal))) return;
	const url = isImageElement ? clonedNode.src : clonedNode.href.baseVal;
	const dataURL = await resourceToDataURL(url, getMimeType(url), options);
	await new Promise((resolve, reject) => {
		clonedNode.onload = resolve;
		clonedNode.onerror = options.onImageErrorHandler ? (...attributes) => {
			try {
				resolve(options.onImageErrorHandler(...attributes));
			} catch (error) {
				reject(error);
			}
		} : reject;
		const image = clonedNode;
		if (image.decode) image.decode = resolve;
		if (image.loading === "lazy") image.loading = "eager";
		if (isImageElement) {
			clonedNode.srcset = "";
			clonedNode.src = dataURL;
		} else clonedNode.href.baseVal = dataURL;
	});
}
async function embedChildren(clonedNode, options) {
	const deferreds = toArray(clonedNode.childNodes).map((child) => embedImages(child, options));
	await Promise.all(deferreds).then(() => clonedNode);
}
async function embedImages(clonedNode, options) {
	if (isInstanceOfElement(clonedNode, Element)) {
		await embedBackground(clonedNode, options);
		await embedImageNode(clonedNode, options);
		await embedChildren(clonedNode, options);
	}
}
//#endregion
//#region node_modules/html-to-image/es/apply-style.js
function applyStyle(node, options) {
	const { style } = node;
	if (options.backgroundColor) style.backgroundColor = options.backgroundColor;
	if (options.width) style.width = `${options.width}px`;
	if (options.height) style.height = `${options.height}px`;
	const manual = options.style;
	if (manual != null) Object.keys(manual).forEach((key) => {
		style[key] = manual[key];
	});
	return node;
}
//#endregion
//#region node_modules/html-to-image/es/embed-webfonts.js
var cssFetchCache = {};
async function fetchCSS(url) {
	let cache = cssFetchCache[url];
	if (cache != null) return cache;
	cache = {
		url,
		cssText: await (await fetch(url)).text()
	};
	cssFetchCache[url] = cache;
	return cache;
}
async function embedFonts(data, options) {
	let cssText = data.cssText;
	const regexUrl = /url\(["']?([^"')]+)["']?\)/g;
	const loadFonts = (cssText.match(/url\([^)]+\)/g) || []).map(async (loc) => {
		let url = loc.replace(regexUrl, "$1");
		if (!url.startsWith("https://")) url = new URL(url, data.url).href;
		return fetchAsDataURL(url, options.fetchRequestInit, ({ result }) => {
			cssText = cssText.replace(loc, `url(${result})`);
			return [loc, result];
		});
	});
	return Promise.all(loadFonts).then(() => cssText);
}
function parseCSS(source) {
	if (source == null) return [];
	const result = [];
	let cssText = source.replace(/(\/\*[\s\S]*?\*\/)/gi, "");
	const keyframesRegex = /* @__PURE__ */ new RegExp("((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})", "gi");
	while (true) {
		const matches = keyframesRegex.exec(cssText);
		if (matches === null) break;
		result.push(matches[0]);
	}
	cssText = cssText.replace(keyframesRegex, "");
	const importRegex = /@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi;
	const unifiedRegex = /* @__PURE__ */ new RegExp("((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})", "gi");
	while (true) {
		let matches = importRegex.exec(cssText);
		if (matches === null) {
			matches = unifiedRegex.exec(cssText);
			if (matches === null) break;
			else importRegex.lastIndex = unifiedRegex.lastIndex;
		} else unifiedRegex.lastIndex = importRegex.lastIndex;
		result.push(matches[0]);
	}
	return result;
}
async function getCSSRules(styleSheets, options) {
	const ret = [];
	const deferreds = [];
	styleSheets.forEach((sheet) => {
		if ("cssRules" in sheet) try {
			toArray(sheet.cssRules || []).forEach((item, index) => {
				if (item.type === CSSRule.IMPORT_RULE) {
					let importIndex = index + 1;
					const url = item.href;
					const deferred = fetchCSS(url).then((metadata) => embedFonts(metadata, options)).then((cssText) => parseCSS(cssText).forEach((rule) => {
						try {
							sheet.insertRule(rule, rule.startsWith("@import") ? importIndex += 1 : sheet.cssRules.length);
						} catch (error) {
							console.error("Error inserting rule from remote css", {
								rule,
								error
							});
						}
					})).catch((e) => {
						console.error("Error loading remote css", e.toString());
					});
					deferreds.push(deferred);
				}
			});
		} catch (e) {
			const inline = styleSheets.find((a) => a.href == null) || document.styleSheets[0];
			if (sheet.href != null) deferreds.push(fetchCSS(sheet.href).then((metadata) => embedFonts(metadata, options)).then((cssText) => parseCSS(cssText).forEach((rule) => {
				inline.insertRule(rule, inline.cssRules.length);
			})).catch((err) => {
				console.error("Error loading remote stylesheet", err);
			}));
			console.error("Error inlining remote css file", e);
		}
	});
	return Promise.all(deferreds).then(() => {
		styleSheets.forEach((sheet) => {
			if ("cssRules" in sheet) try {
				toArray(sheet.cssRules || []).forEach((item) => {
					ret.push(item);
				});
			} catch (e) {
				console.error(`Error while reading CSS rules from ${sheet.href}`, e);
			}
		});
		return ret;
	});
}
function getWebFontRules(cssRules) {
	return cssRules.filter((rule) => rule.type === CSSRule.FONT_FACE_RULE).filter((rule) => shouldEmbed(rule.style.getPropertyValue("src")));
}
async function parseWebFontRules(node, options) {
	if (node.ownerDocument == null) throw new Error("Provided element is not within a Document");
	return getWebFontRules(await getCSSRules(toArray(node.ownerDocument.styleSheets), options));
}
function normalizeFontFamily(font) {
	return font.trim().replace(/["']/g, "");
}
function getUsedFonts(node) {
	const fonts = /* @__PURE__ */ new Set();
	function traverse(node) {
		(node.style.fontFamily || getComputedStyle(node).fontFamily).split(",").forEach((font) => {
			fonts.add(normalizeFontFamily(font));
		});
		Array.from(node.children).forEach((child) => {
			if (child instanceof HTMLElement) traverse(child);
		});
	}
	traverse(node);
	return fonts;
}
async function getWebFontCSS(node, options) {
	const rules = await parseWebFontRules(node, options);
	const usedFonts = getUsedFonts(node);
	return (await Promise.all(rules.filter((rule) => usedFonts.has(normalizeFontFamily(rule.style.fontFamily))).map((rule) => {
		const baseUrl = rule.parentStyleSheet ? rule.parentStyleSheet.href : null;
		return embedResources(rule.cssText, baseUrl, options);
	}))).join("\n");
}
async function embedWebFonts(clonedNode, options) {
	const cssText = options.fontEmbedCSS != null ? options.fontEmbedCSS : options.skipFonts ? null : await getWebFontCSS(clonedNode, options);
	if (cssText) {
		const styleNode = document.createElement("style");
		const sytleContent = document.createTextNode(cssText);
		styleNode.appendChild(sytleContent);
		if (clonedNode.firstChild) clonedNode.insertBefore(styleNode, clonedNode.firstChild);
		else clonedNode.appendChild(styleNode);
	}
}
//#endregion
//#region node_modules/html-to-image/es/index.js
async function toSvg(node, options = {}) {
	const { width, height } = getImageSize(node, options);
	const clonedNode = await cloneNode(node, options, true);
	await embedWebFonts(clonedNode, options);
	await embedImages(clonedNode, options);
	applyStyle(clonedNode, options);
	return await nodeToDataURL(clonedNode, width, height);
}
async function toCanvas(node, options = {}) {
	const { width, height } = getImageSize(node, options);
	const img = await createImage(await toSvg(node, options));
	const canvas = document.createElement("canvas");
	const context = canvas.getContext("2d");
	const ratio = options.pixelRatio || getPixelRatio();
	const canvasWidth = options.canvasWidth || width;
	const canvasHeight = options.canvasHeight || height;
	canvas.width = canvasWidth * ratio;
	canvas.height = canvasHeight * ratio;
	if (!options.skipAutoScale) checkCanvasDimensions(canvas);
	canvas.style.width = `${canvasWidth}`;
	canvas.style.height = `${canvasHeight}`;
	if (options.backgroundColor) {
		context.fillStyle = options.backgroundColor;
		context.fillRect(0, 0, canvas.width, canvas.height);
	}
	context.drawImage(img, 0, 0, canvas.width, canvas.height);
	return canvas;
}
async function toPng(node, options = {}) {
	return (await toCanvas(node, options)).toDataURL();
}
//#endregion
//#region app/page.tsx
var import_jsx_runtime = require_jsx_runtime();
var seed = [
	{
		id: 1,
		name: "แผนกผลิต",
		english: "Production",
		icon: "🏭",
		plan: 48,
		actual: 38,
		budget: 29,
		spent: 6,
		start: "2026-04-10",
		finish: "2026-10-20"
	},
	{
		id: 2,
		name: "แผนกสาธารณูปโภค",
		english: "Utility",
		icon: "🏗️",
		plan: 40,
		actual: 30,
		budget: 20,
		spent: 4,
		start: "2026-05-05",
		finish: "2026-10-15"
	},
	{
		id: 3,
		name: "แผนกซ่อมบำรุง",
		english: "Maintenance",
		icon: "⚙️",
		plan: 52,
		actual: 45,
		budget: 15,
		spent: 3.5,
		start: "2026-05-10",
		finish: "2026-10-28"
	},
	{
		id: 4,
		name: "แผนก QA/QC",
		english: "QA/QC",
		icon: "⚗️",
		plan: 45,
		actual: 35,
		budget: 10,
		spent: 2,
		start: "2026-05-10",
		finish: "2026-10-05"
	},
	{
		id: 5,
		name: "แผนกคลังสินค้า",
		english: "Warehouse",
		icon: "📦",
		plan: 30,
		actual: 20,
		budget: 8,
		spent: 1.3,
		start: "2026-06-15",
		finish: "2026-11-10"
	},
	{
		id: 6,
		name: "แผนกไฟฟ้า",
		english: "Electrical",
		icon: "⚡",
		plan: 35,
		actual: 25,
		budget: 6,
		spent: .8,
		start: "2026-05-20",
		finish: "2026-09-25"
	}
];
var departmentIcons = [
	"🏭",
	"🏗️",
	"⚙️",
	"⚗️",
	"📦",
	"⚡",
	"🔧",
	"🛠️",
	"🚰",
	"🔥",
	"🧪",
	"🧯",
	"🚚",
	"🏢",
	"🔩",
	"🪛"
];
var reportMonths = [
	"เม.ย. 69",
	"พ.ค. 69",
	"มิ.ย. 69",
	"ก.ค. 69",
	"ส.ค. 69",
	"ก.ย. 69",
	"ต.ค. 69",
	"พ.ย. 69",
	"ธ.ค. 69"
];
var reportStart = (/* @__PURE__ */ new Date("2026-04-01T00:00:00")).getTime();
var reportEnd = (/* @__PURE__ */ new Date("2026-12-31T00:00:00")).getTime();
var clamp = (n) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));
var isIsoDate = (value) => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
var datePosition = (value) => {
	const timestamp = (/* @__PURE__ */ new Date(`${value}T00:00:00`)).getTime();
	if (!Number.isFinite(timestamp)) return 0;
	return clamp((timestamp - reportStart) / (reportEnd - reportStart) * 100);
};
var schedulePosition = (department) => {
	const left = datePosition(department.start);
	const end = Math.max(left, datePosition(department.finish));
	return {
		left,
		width: Math.max(.8, end - left)
	};
};
var formatThaiDate = (value) => {
	if (!isIsoDate(value)) return "-";
	return new Intl.DateTimeFormat("th-TH", {
		day: "numeric",
		month: "short",
		year: "2-digit"
	}).format(/* @__PURE__ */ new Date(`${value}T00:00:00`));
};
function Field({ label, value, onChange, suffix, type = "number" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "field",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "input-wrap",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type,
				value,
				min: type === "number" ? 0 : void 0,
				step: "0.1",
				onChange: (e) => onChange(e.target.value)
			}), suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: suffix })]
		})]
	});
}
function Home() {
	const [departments, setDepartments] = (0, import_react.useState)(seed);
	const [title, setTitle] = (0, import_react.useState)("สรุปข้อมูลงบประมาณที่ตั้ง และเกิดจริง เปรียบเทียบกับ %งานซ่อม");
	const [date, setDate] = (0, import_react.useState)("1 พ.ค. 69");
	const [activeId, setActiveId] = (0, import_react.useState)(1);
	const [editing, setEditing] = (0, import_react.useState)(true);
	const [exporting, setExporting] = (0, import_react.useState)(false);
	const reportRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const saved = localStorage.getItem("repair-report-data");
		if (saved) try {
			const parsed = JSON.parse(saved);
			setDepartments((parsed.departments ?? seed).map((department) => {
				const fallback = seed.find((item) => item.id === department.id);
				return {
					...department,
					start: isIsoDate(department.start) ? department.start : fallback?.start ?? "2026-04-01",
					finish: isIsoDate(department.finish) ? department.finish : fallback?.finish ?? "2026-12-31"
				};
			}));
			setTitle(parsed.title ?? title);
			setDate(parsed.date ?? date);
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		localStorage.setItem("repair-report-data", JSON.stringify({
			departments,
			title,
			date
		}));
	}, [
		departments,
		title,
		date
	]);
	const active = departments.find((d) => d.id === activeId) ?? departments[0];
	const totals = (0, import_react.useMemo)(() => {
		const budget = departments.reduce((sum, d) => sum + Number(d.budget || 0), 0);
		const weightedProgress = departments.reduce((sum, d) => sum + clamp(d.actual) * Number(d.budget || 0), 0);
		return {
			budget,
			maxBudget: departments.reduce((max, d) => Math.max(max, Number(d.budget || 0)), 0),
			spent: departments.reduce((sum, d) => sum + Number(d.spent || 0), 0),
			progress: budget > 0 ? Math.round(weightedProgress / budget) : 0
		};
	}, [departments]);
	const updateActive = (key, value) => {
		setDepartments((list) => list.map((d) => d.id === active.id ? {
			...d,
			[key]: [
				"plan",
				"actual",
				"budget",
				"spent"
			].includes(key) ? Number(value) : value
		} : d));
	};
	const addDepartment = () => {
		const next = Math.max(0, ...departments.map((d) => d.id)) + 1;
		setDepartments((list) => [...list, {
			id: next,
			name: "แผนกใหม่",
			english: "Department",
			icon: "🔧",
			plan: 0,
			actual: 0,
			budget: 0,
			spent: 0,
			start: "2026-04-01",
			finish: "2026-12-31"
		}]);
		setActiveId(next);
	};
	const exportPng = async () => {
		if (!reportRef.current) return;
		setExporting(true);
		try {
			const dataUrl = await toPng(reportRef.current, {
				pixelRatio: 2,
				backgroundColor: "#ffffff",
				cacheBust: true
			});
			const link = document.createElement("a");
			link.download = `repair-report-${date.replace(/\s/g, "-")}.png`;
			link.href = dataUrl;
			link.click();
		} finally {
			setExporting(false);
		}
	};
	const resetData = () => {
		if (!window.confirm("ต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้นใช่ไหม? การดำเนินการนี้ย้อนกลับไม่ได้")) return;
		setDepartments(seed.map((department) => ({ ...department })));
		setTitle("สรุปข้อมูลงบประมาณที่ตั้ง และเกิดจริง เปรียบเทียบกับ %งานซ่อม");
		setDate("1 พ.ค. 69");
		setActiveId(1);
		localStorage.removeItem("repair-report-data");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: editing ? "app editing" : "app",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "topbar",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "brand",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "R" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Repair Report" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "สร้างรายงานจากข้อมูลของคุณ" })] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "top-actions",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "saved",
						children: "● บันทึกอัตโนมัติแล้ว"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "reset",
						onClick: resetData,
						children: "รีเซ็ตข้อมูล"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "ghost",
						onClick: () => setEditing((v) => !v),
						children: editing ? "ซ่อนแผงข้อมูล" : "แก้ไขข้อมูล"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "primary",
						onClick: exportPng,
						disabled: exporting,
						children: exporting ? "กำลังสร้างรูป..." : "ดาวน์โหลด PNG"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "workspace",
			children: [editing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "editor",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "editor-heading",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "ข้อมูลรายงาน"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "กรอกครั้งเดียว ได้รูปพร้อมใช้" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "step",
							children: "1 / 2"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "meta-grid",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "หัวข้อรายงาน",
							value: title,
							type: "text",
							onChange: setTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "ข้อมูล ณ วันที่",
							value: date,
							type: "text",
							onChange: setDate
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "section-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "รายชื่อแผนก" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: addDepartment,
							children: "＋ เพิ่มแผนก"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "department-tabs",
						children: departments.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: d.id === active.id ? "active" : "",
							onClick: () => setActiveId(d.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.icon }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								"จริง ",
								d.actual,
								"% · ",
								d.spent.toFixed(2),
								" ลบ."
							] })] })]
						}, d.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "form-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "form-title",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "big-icon",
									children: active.icon
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: active.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "แก้ไขข้อมูลแล้วดูผลทางขวามือได้ทันที" })] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "meta-grid",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "ชื่อแผนก",
									value: active.name,
									type: "text",
									onChange: (v) => updateActive("name", v)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "ชื่อภาษาอังกฤษ",
									value: active.english,
									type: "text",
									onChange: (v) => updateActive("english", v)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "icon-field",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ไอคอนแผนก" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "icon-editor",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "icon-options",
										role: "group",
										"aria-label": "เลือกไอคอนแผนก",
										children: departmentIcons.map((icon) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: active.icon === icon ? "selected" : "",
											onClick: () => updateActive("icon", icon),
											"aria-label": `ใช้ไอคอน ${icon}`,
											"aria-pressed": active.icon === icon,
											children: icon
										}, icon))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "custom-icon",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "หรือพิมพ์อีโมจิเอง" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: active.icon,
											onChange: (event) => updateActive("icon", event.target.value),
											"aria-label": "อีโมจิไอคอนแผนก"
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "number-grid",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "% งานตามแผน",
										value: active.plan,
										suffix: "%",
										onChange: (v) => updateActive("plan", v)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "% งานที่เกิดจริง",
										value: active.actual,
										suffix: "%",
										onChange: (v) => updateActive("actual", v)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "งบประมาณที่ตั้ง",
										value: active.budget,
										suffix: "ลบ.",
										onChange: (v) => updateActive("budget", v)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "งบที่ใช้จริง",
										value: active.spent,
										suffix: "ลบ.",
										onChange: (v) => updateActive("spent", v)
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "meta-grid",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "วันที่เริ่มต้น",
									value: active.start,
									type: "date",
									onChange: (v) => updateActive("start", v)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "คาดว่าเสร็จ",
									value: active.finish,
									type: "date",
									onChange: (v) => updateActive("finish", v)
								})]
							}),
							departments.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "delete",
								onClick: () => {
									setDepartments((list) => list.filter((d) => d.id !== active.id));
									setActiveId(departments.find((d) => d.id !== active.id)?.id ?? 1);
								},
								children: "ลบแผนกนี้"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "preview-pane",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "preview-label",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ตัวอย่างรายงาน" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "อัปเดตแบบเรียลไทม์" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "report-shell",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "report",
						ref: reportRef,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "report-head",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: title }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["ข้อมูล ณ วันที่ ", date] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "summary",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "งบประมาณรวมที่ตั้ง" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: totals.budget.toFixed(2) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ล้านบาท" })
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "orange",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "งบที่ใช้จริงรวม" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: totals.spent.toFixed(2) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "ล้านบาท" })
										]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "table-head",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "แผนก" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ความคืบหน้างานและงบประมาณ" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "คาดว่าเสร็จ" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "งบที่ตั้ง" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ใช้จริง" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "timeline",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "overall",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "%งานซ่อมสะสมรวมทุกแผนก" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [totals.progress, "%"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "timeline-axis",
									children: reportMonths.map((month, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "tick",
										style: { left: `${index * 12.5}%` },
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: month }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})]
									}, month))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rows",
								children: departments.map((d) => {
									const schedule = schedulePosition(d);
									const budgetPercent = totals.maxBudget > 0 ? clamp(d.budget / totals.maxBudget * 100) : 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "report-row",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "dept",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.icon }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [d.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
													"(",
													d.english,
													")"
												] })] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "charts",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "chart-line work",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "งานซ่อม" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "bar",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "schedule-bar",
															style: {
																left: `${schedule.left}%`,
																width: `${schedule.width}%`
															},
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "actual-bar",
																	style: { width: `${clamp(d.actual)}%` }
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
																	className: "actual-mark",
																	style: { left: `${clamp(d.actual)}%` },
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
																		"จริง ",
																		clamp(d.actual),
																		"%"
																	] })
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
																	className: "plan-mark",
																	style: { left: `${clamp(d.plan)}%` },
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
																		"แผน ",
																		clamp(d.plan),
																		"%"
																	] })
																})
															]
														})
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "chart-line budget",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "งบประมาณ" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "budget-column",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "budget-readout",
															children: [
																Math.round(budgetPercent),
																"% · ตั้ง ",
																d.budget.toFixed(2),
																" · ใช้จริง ",
																d.spent.toFixed(2),
																" ลบ."
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "budget-track",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "budget-bar",
																style: { width: `${budgetPercent}%` },
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${Math.min(100, d.spent / Math.max(.01, d.budget) * 100)}%` } })
															})
														})]
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "finish",
												children: formatThaiDate(d.finish)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "money",
												children: d.budget.toFixed(2)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "money spent",
												children: d.spent.toFixed(2)
											})
										]
									}, d.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "legend",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "hatch" }), " งานที่ทำได้จริงสะสม"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "outline" }), " งานซ่อมที่เหลือ"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "blue-line" }), " แผน %สะสม"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "black-line" }), " จริง %สะสม"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "gray" }), " งบประมาณที่ตั้ง"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "dark" }), " งบที่ใช้จริง"] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "note",
								children: "หมายเหตุ : ข้อมูลหน่วยเป็น ล้านบาท"
							})
						]
					})
				})]
			})]
		})]
	});
}
//#endregion
export { Home as default };

// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, _ = g ? g.emptyScript : "", v = h.reactiveElementPolyfillSupport, y = (e, t) => e, b = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? _ : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, x = (e, t) => !l(e, t), S = {
	attribute: !0,
	type: String,
	converter: b,
	reflect: !1,
	useDefault: !1,
	hasChanged: x
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var C = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = S) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? S;
	}
	static _$Ei() {
		if (this.hasOwnProperty(y("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(y("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(y("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? b : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? b : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? x)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
C.elementStyles = [], C.shadowRootOptions = { mode: "open" }, C[y("elementProperties")] = /* @__PURE__ */ new Map(), C[y("finalized")] = /* @__PURE__ */ new Map(), v?.({ ReactiveElement: C }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var w = globalThis, T = (e) => e, E = w.trustedTypes, ee = E ? E.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, te = "$lit$", ne = `lit$${Math.random().toFixed(9).slice(2)}$`, re = "?" + ne, ie = `<${re}>`, ae = document, oe = () => ae.createComment(""), se = (e) => e === null || typeof e != "object" && typeof e != "function", ce = Array.isArray, le = (e) => ce(e) || typeof e?.[Symbol.iterator] == "function", ue = "[ 	\n\f\r]", de = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, fe = /-->/g, pe = />/g, me = RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), he = /'/g, ge = /"/g, _e = /^(?:script|style|textarea|title)$/i, ve = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), D = ve(1), O = ve(2), ye = Symbol.for("lit-noChange"), k = Symbol.for("lit-nothing"), be = /* @__PURE__ */ new WeakMap(), xe = ae.createTreeWalker(ae, 129);
function Se(e, t) {
	if (!ce(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ee === void 0 ? t : ee.createHTML(t);
}
var Ce = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = de;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === de ? c[1] === "!--" ? o = fe : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = me) : (_e.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = me) : o = pe : o === me ? c[0] === ">" ? (o = i ?? de, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? me : c[3] === "\"" ? ge : he) : o === ge || o === he ? o = me : o === fe || o === pe ? o = de : (o = me, i = void 0);
		let d = o === me && e[t + 1].startsWith("/>") ? " " : "";
		a += o === de ? n + ie : l >= 0 ? (r.push(s), n.slice(0, l) + te + n.slice(l) + ne + d) : n + ne + (l === -2 ? t : d);
	}
	return [Se(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, we = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Ce(t, n);
		if (this.el = e.createElement(l, r), xe.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = xe.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(te)) {
					let t = u[o++], n = i.getAttribute(e).split(ne), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? ke : r[1] === "?" ? Ae : r[1] === "@" ? je : Oe
					}), i.removeAttribute(e);
				} else e.startsWith(ne) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (_e.test(i.tagName)) {
					let e = i.textContent.split(ne), t = e.length - 1;
					if (t > 0) {
						i.textContent = E ? E.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], oe()), xe.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], oe());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === re) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(ne, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += ne.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = ae.createElement("template");
		return n.innerHTML = e, n;
	}
};
function Te(e, t, n = e, r) {
	if (t === ye) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = se(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = Te(e, i._$AS(e, t.values), i, r)), t;
}
var Ee = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? ae).importNode(t, !0);
		xe.currentNode = r;
		let i = xe.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new De(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Me(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = xe.nextNode(), a++);
		}
		return xe.currentNode = ae, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, De = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = k, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = Te(this, e, t), se(e) ? e === k || e == null || e === "" ? (this._$AH !== k && this._$AR(), this._$AH = k) : e !== this._$AH && e !== ye && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? le(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== k && se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(ae.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = we.createElement(Se(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Ee(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = be.get(e.strings);
		return t === void 0 && be.set(e.strings, t = new we(e)), t;
	}
	k(t) {
		ce(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(oe()), this.O(oe()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = T(e).nextSibling;
			T(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Oe = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = k, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = k;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = Te(this, e, t, 0), a = !se(e) || e !== this._$AH && e !== ye, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = Te(this, r[n + o], t, o), s === ye && (s = this._$AH[o]), a ||= !se(s) || s !== this._$AH[o], s === k ? e = k : e !== k && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === k ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, ke = class extends Oe {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === k ? void 0 : e;
	}
}, Ae = class extends Oe {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== k);
	}
}, je = class extends Oe {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = Te(this, e, t, 0) ?? k) === ye) return;
		let n = this._$AH, r = e === k && n !== k || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== k && (n === k || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Me = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		Te(this, e);
	}
}, Ne = {
	M: te,
	P: ne,
	A: re,
	C: 1,
	L: Ce,
	R: Ee,
	D: le,
	V: Te,
	I: De,
	H: Oe,
	N: Ae,
	U: je,
	B: ke,
	F: Me
}, Pe = w.litHtmlPolyfillSupport;
Pe?.(we, De), (w.litHtmlVersions ??= []).push("3.3.3");
var Fe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new De(t.insertBefore(oe(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Ie = globalThis, Le = class extends C {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Fe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return ye;
	}
};
Le._$litElement$ = !0, Le.finalized = !0, Ie.litElementHydrateSupport?.({ LitElement: Le });
var Re = Ie.litElementPolyfillSupport;
Re?.({ LitElement: Le }), (Ie.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var ze = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Be = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ve = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: He } = Ne, Ue = (e) => e, We = () => document.createComment(""), Ge = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new He(r.insertBefore(We(), i), r.insertBefore(We(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = Ue(e).nextSibling;
				Ue(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, Ke = (e, t, n = e) => (e._$AI(t, n), e), qe = {}, Je = (e, t = qe) => e._$AH = t, Ye = (e) => e._$AH, Xe = (e) => {
	e._$AR(), e._$AA.remove();
}, Ze = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, Qe = Be(class extends Ve {
	constructor(e) {
		if (super(e), e.type !== ze.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = Ye(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = Ke(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = Ke(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = Ke(i[d], a[m]), Ge(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = Ke(i[f], a[p]), Ge(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = Ze(o, p, m), u = Ze(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = Ge(e, i[d]);
					Ke(t, a[p]), c[p] = t;
				} else c[p] = Ke(n, a[p]), Ge(e, i[d], n), i[t] = null;
				p++;
			} else Xe(i[f]), f--;
		} else Xe(i[d]), d++;
		for (; p <= m;) {
			let t = Ge(e, c[m + 1]);
			Ke(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && Xe(e);
		}
		return this.ut = o, Je(e, c), ye;
	}
}), $e = Be(class extends Ve {
	constructor() {
		super(...arguments), this.key = k;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (Je(e), this.key = t), n;
	}
}), et = /* @__PURE__ */ new Set(), tt = null;
function nt(e) {
	tt ? tt.includes(e) || tt.push(e) : et.has(e) || (et.add(e), console.warn(`hearth-card: ${e}`));
}
function rt(e) {
	let t = tt, n = [];
	tt = n;
	try {
		e();
	} finally {
		tt = t;
	}
	return n;
}
function it(e, t) {
	return e.shape = t, e;
}
var A = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function j(e, t) {
	nt(`${e} should be ${t} (ignored)`);
}
var M = (e, t) => typeof e == "string" ? e : j(t, "text"), N = (e, t) => typeof e == "string" ? e : j(t, "an entity id"), P = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : j(t, "a number"), at = (e, t) => typeof e == "boolean" ? e : j(t, "true or false");
function ot(...e) {
	return (t, n) => e.includes(t) ? t : j(n, `one of ${e.join(", ")}`);
}
function st(e) {
	return (t, n) => typeof t == "number" && Number.isFinite(t) && t >= e ? t : j(n, `a number of at least ${e}`);
}
function ct(e) {
	return (t, n) => typeof t == "number" && Number.isInteger(t) && t >= 0 && t <= e ? t : j(n, `a whole number from 0 to ${e}`);
}
var F = it((e, t) => {
	if (typeof e == "string") return e ? { entity: e } : j(t, "an entity id");
	if (A(e) && typeof e.entity == "string" && e.entity) {
		lt(e, ["entity", "name"], t);
		let n = e.name;
		return n != null && typeof n != "string" && j(`${t}.name`, "text"), typeof n == "string" && n ? {
			entity: e.entity,
			name: n
		} : { entity: e.entity };
	}
	return j(t, "an entity id or {entity, name}");
}, { keys: {
	entity: N,
	name: M
} });
function I(e) {
	return it((t, n) => {
		let r = Array.isArray(t) ? t : [t], i = [];
		return r.forEach((r, a) => {
			if (r == null) return;
			let o = e(r, Array.isArray(t) ? `${n}[${a}]` : n);
			o !== void 0 && i.push(o);
		}), i;
	}, { item: e });
}
function lt(e, t, n) {
	for (let r of Object.keys(e)) t.includes(r) || nt(`unknown key ${n ? `${n}.` : ""}${r} (ignored)`);
}
function L(e) {
	return it((t, n) => {
		if (!A(t)) return j(n, "a group of keys");
		lt(t, Object.keys(e), n);
		let r = {};
		for (let [i, a] of Object.entries(e)) {
			let e = t[i];
			if (e === void 0) continue;
			if (e === null) {
				r[i] = null;
				continue;
			}
			let o = a(e, n ? `${n}.${i}` : i);
			o !== void 0 && (r[i] = o);
		}
		return r;
	}, { keys: e });
}
function ut(e) {
	return it((t, n) => {
		if (!A(t)) return j(n, "a group of colours");
		let r = {};
		for (let [i, a] of Object.entries(t)) e.includes(i) ? typeof a == "string" && /^#[0-9a-f]{6}$/i.test(a) ? r[i] = a : a !== null && j(`${n}.${i}`, "a colour like #1f4a8a") : nt(`unknown key ${n}.${i} (ignored)`);
		return r;
	}, { keys: Object.fromEntries(e.map((e) => [e, M])) });
}
var dt = [
	"upstairs",
	"main",
	"basement"
], ft = {
	name: M,
	floor: ot(...dt),
	row: ct(9),
	col: ct(2),
	doors: I(F),
	windows: I(F),
	garage: I(F),
	lights: I(F),
	lock: I(F),
	temperature: I(N),
	speakers: I(F),
	remove: at
}, pt = Object.keys(ft), mt = [
	"doors",
	"windows",
	"garage",
	"lights",
	"lock",
	"temperature",
	"speakers"
], ht = it((e, t) => {
	if (!A(e)) return j(t, "a place: {name, floor, row, col, ...}");
	if (lt(e, pt, t), typeof e.name != "string" || !e.name) return j(`${t}.name`, "the place's name");
	if (e.remove === !0) return;
	let n = e.floor === void 0 || e.floor === null ? "main" : ot(...dt)(e.floor, `${t}.floor`);
	if (!n) return;
	let r = (n, r, i) => e[n] === void 0 || e[n] === null ? i : ct(r)(e[n], `${t}.${n}`) ?? i, i = (n) => e[n] === void 0 || e[n] === null ? [] : I(F)(e[n], `${t}.${n}`) ?? [];
	return {
		name: e.name,
		floor: n,
		row: r("row", 9, 0),
		col: r("col", 2, 1),
		doors: [...i("doors"), ...i("garage")],
		windows: i("windows"),
		lights: i("lights"),
		locks: i("lock"),
		temperature: e.temperature === void 0 || e.temperature === null ? [] : I(N)(e.temperature, `${t}.temperature`) ?? [],
		speakers: i("speakers")
	};
}, { keys: ft }), gt = (e, t) => {
	if (!A(e)) return j(t, "a place: {name, floor, row, col, things}");
	if (lt(e, [
		"name",
		"floor",
		"row",
		"col",
		"things"
	], t), typeof e.name != "string" || !e.name) return j(`${t}.name`, "the place's name");
	let n = ot(...dt)(e.floor, `${t}.floor`);
	if (!n) return;
	let r = (n, r, i) => e[n] === void 0 || e[n] === null ? i : ct(r)(e[n], `${t}.${n}`) ?? i;
	return {
		name: e.name,
		floor: n,
		row: r("row", 9, 0),
		col: r("col", 2, 1),
		things: e.things === void 0 || e.things === null ? [] : I(N)(e.things, `${t}.things`) ?? []
	};
}, _t = {
	soc: N,
	energy: N,
	name: M,
	cycles: N,
	temperature: N,
	capacity: P
}, vt = it((e, t) => {
	if (typeof e == "string") return e ? { soc: e } : j(t, "a pack");
	if (!A(e)) return j(t, "a pack: {soc, energy, name, cycles, temperature, capacity}");
	let n = e.soc ?? e.entity;
	if (typeof n != "string" || !n) return j(`${t}.soc`, "the pack's charge (an entity id)");
	let r = L({
		..._t,
		entity: N
	})(e, t) ?? {};
	return delete r.entity, {
		...r,
		soc: n
	};
}, { keys: _t }), yt = it((e, t) => {
	if (typeof e == "string") return e ? {
		entity: e,
		before_sunset: 0,
		after_sunrise: 0
	} : j(t, "a light");
	if (!A(e) || typeof e.entity != "string" || !e.entity) return j(t, "{entity, before_sunset, after_sunrise}");
	let n = L({
		entity: N,
		before_sunset: P,
		after_sunrise: P
	})(e, t) ?? {};
	return {
		entity: e.entity,
		before_sunset: n.before_sunset ?? 0,
		after_sunrise: n.after_sunrise ?? 0
	};
}, { keys: {
	entity: N,
	before_sunset: P,
	after_sunrise: P
} }), bt = L({
	cost: N,
	used: N
}), xt = L({
	off_peak: bt,
	mid_peak: bt,
	peak: bt
}), St = L({
	midpeak_start: P,
	peak_start: P,
	peak_end: P,
	rates: L({
		off_peak: P,
		mid_peak: P,
		peak: P
	}),
	daily_charge: P
}), Ct = L({
	co2: N,
	humidity: N,
	aqi: N
}), wt = {
	entity: N,
	kind: ot("daily_total", "cumulative")
}, Tt = it((e, t) => typeof e == "string" ? e ? { entity: e } : j(t, "an entity id") : A(e) ? L(wt)(e, t) : j(t, "an entity id or {entity, kind}"), { keys: wt }), Et = it((e, t) => typeof e == "string" ? e || j(t, "an entity id") : A(e) ? L({
	import: N,
	export: N
})(e, t) : j(t, "an entity id (+ import / - export) or {import, export}"), { keys: {
	import: N,
	export: N
} }), Dt = it((e, t) => e === "energy" ? e : A(e) ? L({
	now: N,
	today: N,
	remaining: N,
	tomorrow: N
})(e, t) : j(t, "{now, today, remaining, tomorrow} or energy"), { keys: {
	now: N,
	today: N,
	remaining: N,
	tomorrow: N
} }), Ot = (e, t) => e === "integrate" || typeof e == "string" && e.includes(".") ? e : j(t, "integrate or an energy meter's entity id"), kt = [
	"sun",
	"mon",
	"tue",
	"wed",
	"thu",
	"fri",
	"sat"
], At = [
	"sunday",
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday"
], jt = (e, t) => {
	let n = /* @__PURE__ */ new Set();
	for (let r of Array.isArray(e) ? e : [e]) {
		let e = typeof r == "string" ? r.trim().toLowerCase() : "";
		if (e === "weekdays") [
			1,
			2,
			3,
			4,
			5
		].forEach((e) => n.add(e));
		else if (e === "weekends") [0, 6].forEach((e) => n.add(e));
		else if (e === "every day" || e === "daily" || e === "all") [
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].forEach((e) => n.add(e));
		else if (kt.includes(e)) n.add(kt.indexOf(e));
		else if (At.includes(e)) n.add(At.indexOf(e));
		else return j(t, "weekdays, weekends, every day or day names (mon to sun)");
	}
	return [...n].sort((e, t) => e - t);
}, Mt = (e, t) => {
	if (typeof e == "number" && Number.isFinite(e) && e >= 0 && e <= 24) return e;
	let n = typeof e == "string" ? /^(\d{1,2}):(\d{2})$/.exec(e.trim()) : null;
	if (n) {
		let e = Number(n[1]) + Number(n[2]) / 60;
		if (Number(n[2]) < 60 && e <= 24) return e;
	}
	return j(t, "an hour from 0 to 24 (17, 16.5 or \"16:30\")");
}, Nt = {
	name: M,
	rate: P,
	from: Mt,
	to: Mt,
	days: jt
}, Pt = it((e, t) => {
	if (!A(e)) return j(t, "a band: {name, rate, from, to, days}");
	let n = L(Nt)(e, t) ?? {};
	return typeof n.rate == "number" ? (typeof n.from == "number" != (typeof n.to == "number") && (nt(`${t} needs both from and to, or neither (every hour no other band holds): its hours are ignored`), delete n.from, delete n.to), n) : j(`${t}.rate`, "the band's price per kWh");
}, { keys: Nt }), Ft = it((e, t) => typeof e == "string" ? e ? { entity: e } : j(t, "an entity id") : !A(e) || typeof e.entity != "string" || !e.entity ? j(t, "an entity id or {entity, attribute}") : L({
	entity: N,
	attribute: M
})(e, t), { keys: {
	entity: N,
	attribute: M
} }), It = L({
	bands: I(Pt),
	daily_charge: P,
	daily_charge_in_bands: at,
	holidays: Ft
}), Lt = it((e, t) => {
	if (typeof e == "string") return e ? { thermostat: [e] } : j(t, "a thermostat's entity id");
	if (!A(e)) return j(t, "a zone: {name, thermostat}");
	let n = L({
		name: M,
		thermostat: I(N)
	})(e, t) ?? {};
	return !Array.isArray(n.thermostat) || !n.thermostat.length ? j(`${t}.thermostat`, "the zone's thermostat (an entity id, or several)") : n;
}, { keys: {
	name: M,
	thermostat: I(N)
} }), Rt = it((e, t) => {
	if (A(e) && typeof e.entity == "string" && e.entity) {
		lt(e, [
			"entity",
			"name",
			"running_from_mode"
		], t);
		let n = F({
			entity: e.entity,
			...e.name === void 0 ? {} : { name: e.name }
		}, t);
		return n ? e.running_from_mode !== void 0 && e.running_from_mode !== null && at(e.running_from_mode, `${t}.running_from_mode`) ? {
			...n,
			running_from_mode: !0
		} : n : void 0;
	}
	return F(e, t);
}, { keys: {
	entity: N,
	name: M,
	running_from_mode: at
} }), zt = {
	energy: L({
		topology: ot("inline_inverter", "grid_tied"),
		planner: N,
		peak_shaver: L({
			health: N,
			peak_end_forecast: N,
			plan_summary: N
		}),
		inverter: L({
			ac_in: N,
			ac_out: N,
			dc_in: N
		}),
		mains: N,
		grid_power: Et,
		solar_power: N,
		home_power: N,
		battery: L({
			soc: N,
			power: N,
			usable: N,
			name: M,
			capacity: P,
			packs: I(vt)
		}),
		forecast: Dt,
		today: L({
			grid: Tt,
			cost: Tt,
			solar: Ot,
			bands: xt
		}),
		circuits: I(F),
		tariff: It,
		tou: St
	}),
	climate: L({
		thermostat: I(N),
		zones: I(Lt),
		acs: I(Rt),
		outside: N,
		air: Ct,
		order: I(M)
	}),
	music: L({
		provider: ot("auto", "sonos", "basic"),
		play_room: N,
		paused_hours: P,
		order: I(N)
	}),
	house: L({
		night_lights: I(yt),
		silent_hours: P,
		order: I(N)
	}),
	rest: L({
		backgrounds: M,
		bg_minutes: st(1)
	})
}, Bt = L({
	plan: N,
	gauge: N,
	grid_in: N,
	inverter_out: N,
	solar_in: N,
	usable: N,
	packs: I(vt),
	ac500_pack: L({
		name: M,
		capacity: P
	}),
	mains: N,
	solar_forecast_now: N,
	solar_tomorrow: N,
	solar_left: N,
	solar_forecast: N,
	grid_today: N,
	cost_today: N,
	cost: xt,
	circuits: I(F),
	thermostat: I(N),
	acs: I(F),
	rooms: I((e, t) => {
		if (!A(e)) return j(t, "a room: {name, entity}");
		lt(e, ["name", "entity"], t);
		let n = e.entity === void 0 || e.entity === null ? [] : I(N)(e.entity, `${t}.entity`) ?? [];
		return n.length ? {
			name: typeof e.name == "string" && e.name ? e.name : null,
			entity: n
		} : j(`${t}.entity`, "the room's temperature sensor");
	}),
	outside: N,
	air: Ct,
	players: I(F),
	doors: I(F),
	windows: I(F),
	lock: (e, t) => e === "" || A(e) && e.entity === "" ? null : F(e, t),
	lights: I(F),
	night_lights: I(yt),
	sun: N,
	weather: N
}), Vt = {
	type: M,
	theme: ot("auto", "dark", "light"),
	wall: at,
	unlock: at,
	rest_after: P,
	hold: P,
	waits: L({
		lock: P,
		light: P,
		media_player: P
	}),
	height: M,
	rail_min_stage: P,
	bg: at,
	weather: N,
	sun: N
}, Ht = I(ht), Ut = {
	play_room: N,
	paused_hours: P,
	silent_hours: P,
	backgrounds: M,
	bg_minutes: st(1)
}, Wt = [
	"grid_options",
	"layout_options",
	"view_layout",
	"visibility",
	"card_mod"
];
function Gt(e, t, n) {
	let r = {}, i = {};
	if (!A(e)) return e != null && nt("the card's config should be a group of keys (ignored)"), {
		v2: r,
		old: i
	};
	for (let [a, o] of Object.entries(e)) {
		if (o === void 0 || a === "preset" || a === "discover" || a === "merge" || Wt.includes(a)) continue;
		let e = (e, t) => {
			if (o === null) e[a] = null;
			else {
				let n = t(o, a);
				n !== void 0 && (e[a] = n);
			}
		};
		if (a === "colors") e(r, ut(t));
		else if (a === "sky_colors") e(r, ut(n));
		else if (Vt[a]) e(r, Vt[a]);
		else if (zt[a]) e(r, zt[a]);
		else if (Ut[a]) e(i, Ut[a]);
		else if (a === "entities") e(i, Bt);
		else if (a === "tou") e(i, St);
		else if (a === "speaker_places") e(i, I(gt));
		else if (a === "places") {
			if (Array.isArray(o) && !o.length) {
				r[a] = o, i[a] = o;
				continue;
			}
			let t = (Array.isArray(o) ? o : [o]).some((e) => A(e) && mt.some((t) => e[t] !== void 0)), n = t ? r : i;
			e(n, t ? Ht : I(gt)), Array.isArray(n[a]) && !n[a].length && (!Array.isArray(o) || o.length) && delete n[a];
		} else nt(`unknown key ${a} (ignored)`);
	}
	return {
		v2: r,
		old: i
	};
}
function Kt(e, t) {
	if (t === void 0) return e;
	if (!A(e) || !A(t)) return t;
	let n = { ...e };
	for (let [r, i] of Object.entries(t)) n[r] = Kt(e[r], i);
	return n;
}
// src/model/houses.ts
var qt = {}, Jt = {}, Yt = {
	grid: "#1f4a8a",
	solar: "#c98500",
	battery: "#1f6b4f",
	heat: "#7a2e1f",
	cool: "#2a6f9a",
	music: "#5a2f5f",
	trouble: "#c2362b",
	idle: "#1c1f24"
}, Xt = {
	sunny: "#e3a21a",
	"clear-night": "#3b3f95",
	partlycloudy: "#b59869",
	cloudy: "#7c8796",
	fog: "#aab1b9",
	rainy: "#3f7cc0",
	pouring: "#2650a8",
	snowy: "#d6e8f6",
	"snowy-rainy": "#9dbdd8",
	hail: "#8fb0c8",
	lightning: "#6a55b0",
	"lightning-rainy": "#6a55b0",
	windy: "#4f9e92",
	"windy-variant": "#4f9e92",
	exceptional: "#6a55b0"
}, Zt = {
	type: "custom:hearth-card",
	theme: "auto",
	wall: !1,
	colors: Yt,
	sky_colors: Xt,
	unlock: !0,
	rest_after: 60,
	paused_hours: 6,
	silent_hours: 12,
	rail_min_stage: 540,
	height: "",
	waits: {
		lock: 20,
		light: 6,
		media_player: 10
	},
	hold: .5,
	backgrounds: "media-source://media_source/local/hearth",
	bg: !0,
	bg_minutes: 15
}, Qt = {
	...qt,
	none: {}
}, $t = {
	none: "Nothing: only what is set here",
	...Jt
}, en = "none", tn = [
	"places",
	"weather",
	"climate",
	"energy"
], nn = [
	"sonos",
	"cast",
	"music_assistant",
	"mass"
], rn = "°", an = (e) => !!e && typeof e == "object" && !Array.isArray(e), on = (e) => typeof e == "string" ? e : "";
function sn(e) {
	let t = e.entities, n = Object.keys(t || e.states), r = [];
	for (let i of n) {
		let n = t?.[i] ?? {};
		if (n.hidden || n.entity_category) continue;
		let a = on(n.device_id), o = on(n.area_id) || on(e.devices?.[a]?.area_id);
		o && !e.areas?.[o] && (o = ""), r.push({
			id: i,
			domain: i.slice(0, i.indexOf(".")),
			st: e.states[i],
			platform: on(n.platform),
			device: a,
			area: o
		});
	}
	return r;
}
var cn = (e) => on(e.st?.attributes.device_class);
function ln(e) {
	let t = cn(e);
	switch (e.domain) {
		case "binary_sensor": return t === "door" || t === "garage_door" || t === "opening" ? "doors" : t === "window" ? "windows" : null;
		case "cover": return t === "garage" ? "garage" : null;
		case "lock": return "lock";
		case "light": return e.platform === "group" || Array.isArray(e.st?.attributes.entity_id) ? null : "lights";
		case "media_player": return t === "speaker" || t === "receiver" || nn.includes(e.platform) && t !== "tv" ? "speakers" : null;
		case "sensor": {
			let n = on(e.st?.attributes.unit_of_measurement);
			return t === "temperature" && (n === `${rn}C` || n === `${rn}F`) ? "temperature" : null;
		}
		default: return null;
	}
}
function un(e, t, n) {
	let r = n === "lights" ? /\s+lights?$/i : n === "lock" ? /\s+lock$/i : null, i = sr(e.states, t.id) ?? on(e.entities?.[t.id]?.name);
	if (!r || !i) return;
	let a = i.replace(r, "").trim();
	return a && a !== i ? a : void 0;
}
function dn(e) {
	let t = Object.values(e.floors ?? {}).filter((e) => !!e && !!e.floor_id).map((e, t) => ({
		id: e.floor_id,
		level: typeof e.level == "number" ? e.level : 0,
		i: t
	})).sort((e, t) => t.level - e.level || e.i - t.i), n = /* @__PURE__ */ new Map();
	if (!t.length) return n;
	let r = t.findIndex((e) => e.level <= 0);
	return r < 0 && (r = t.length - 1), t.forEach((e, t) => n.set(e.id, t < r ? "upstairs" : t === r ? "main" : "basement")), n;
}
var fn = 30;
function pn(e, t) {
	let n = dn(e), r = /* @__PURE__ */ new Map(), i = [];
	for (let e of t) ln(e) && (e.area ? r.set(e.area, [...r.get(e.area) ?? [], e]) : ln(e) !== "temperature" && i.push(e));
	let a = (t, n, r) => {
		let i = (n) => t.filter((e) => ln(e) === n).map((t) => {
			let i = n === "speakers" ? r ? sr(e.states, t.id) ?? void 0 : void 0 : un(e, t, n);
			return i ? {
				entity: t.id,
				name: i
			} : t.id;
		}), a = on(n?.temperature_entity_id), o = a && (e.states[a] || e.entities?.[a]) ? [a] : i("temperature").slice(0, 1).map((e) => typeof e == "string" ? e : e.entity), s = {};
		for (let e of [
			"doors",
			"windows",
			"garage",
			"lights",
			"speakers"
		]) {
			let t = i(e);
			t.length && (s[e] = t);
		}
		let c = i("lock");
		return c.length && (s.lock = c), o.length && !r && (s.temperature = o), s;
	}, o = {
		upstairs: [],
		main: [],
		basement: []
	}, s = Object.values(e.areas ?? {}).filter((e) => !!e && !!e.area_id), c = [...[...n.keys()].flatMap((e) => s.filter((t) => t.floor_id === e)), ...s.filter((e) => !e.floor_id || !n.has(e.floor_id))], l = [];
	for (let e of c) {
		let t = r.get(e.area_id) ?? [], i = a(t, e, !1);
		if (!Object.keys(i).length) continue;
		let s = e.floor_id && n.get(e.floor_id) || "main", c = o[s];
		c.length >= fn - +(s === "main") ? l.push(...t.filter((e) => ln(e) !== "temperature")) : c.push({
			name: e.name || e.area_id,
			floor: s,
			row: 0,
			col: 0,
			...i
		});
	}
	let u = a([...l, ...i], void 0, !0);
	return Object.keys(u).length && o.main.push({
		name: "Elsewhere",
		floor: "main",
		row: 0,
		col: 0,
		...u
	}), [
		"upstairs",
		"main",
		"basement"
	].flatMap((e) => o[e].map((e, t) => ({
		...e,
		row: Math.floor(t / 3),
		col: t % 3
	})));
}
function mn(e) {
	return e.find((e) => e.domain === "weather" && (Number(e.st?.attributes.supported_features) & 7) > 0)?.id ?? "";
}
var hn = (e, t, n) => t ? e.find((e) => e.domain === "sensor" && e.device === t && cn(e) === n)?.id ?? "" : "";
function gn(e, t, n, r) {
	let i = [], a = [];
	for (let n of t) {
		if (n.domain !== "climate") continue;
		let t = n.st?.attributes.hvac_modes;
		if (Array.isArray(t)) {
			if (t.includes("heat") || t.includes("heat_cool")) {
				let t = e.devices?.[n.device], r = (on(t?.name_by_user) || on(t?.name) || sr(e.states, n.id) || n.id).toLowerCase(), a = `${n.area} ${r}`, o = i.find((e) => e.key === a);
				o ? o.ids.push(n) : i.push({
					key: a,
					ids: [n]
				});
			} else t.includes("cool") && a.push(n.id);
		}
	}
	let o = i.map((e) => [...e.ids].sort((e, t) => Number(e.platform === "homekit_controller") - Number(t.platform === "homekit_controller"))), s = o.map((e) => e[0]?.platform === "ecobee" && e.every((e) => e.platform === "ecobee" || e.platform === "homekit_controller") ? [...e.filter((e) => e.platform === "homekit_controller"), ...e.filter((e) => e.platform === "ecobee")].map((e) => e.id) : e.map((e) => e.id)), c = {};
	s.length === 1 ? c.thermostat = s[0] : s.length > 1 && (c.zones = s.map((e) => ({ thermostat: e }))), a.length && (c.acs = a);
	let l = t.find((e) => e.id === r)?.device ?? "", u = t.some((e) => e.domain === "climate" && e.device === l) ? "" : hn(t, l, "temperature");
	u && (c.outside = u);
	let d = o[0]?.[0], f = d?.area ? e.areas?.[d.area] : void 0, p = f ? n.find((e) => e.name === (f.name || f.area_id) && e.temperature?.length) : void 0;
	if (d && p) {
		let e = {}, n = hn(t, d.device, "carbon_dioxide"), r = hn(t, d.device, "humidity") || on(f?.humidity_entity_id), i = hn(t, d.device, "aqi");
		n && (e.co2 = n), r && (e.humidity = r), i && (e.aqi = i), Object.keys(e).length && (c.air = e, c.order = [p.name]);
	}
	return c.thermostat || c.zones || c.acs || c.outside ? c : null;
}
function _n(e, t) {
	let n = (t?.prefs?.energy_sources ?? []).filter(an), r = (t) => typeof t == "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(t) && (e.states[t] || e.entities?.[t]) ? t : "", i = (e) => n.filter((t) => t.type === e), a = (e) => r(e.stat_rate) || (an(e.power_config) ? r(e.power_config.stat_rate) : ""), o = { topology: "grid_tied" };
	for (let e of i("grid")) {
		let t = an(e.power_config) ? e.power_config : {}, n = Array.isArray(e.power) && an(e.power[0]) ? r(e.power[0].stat_rate) : "", i = a(e) || n;
		if (i ? o.grid_power = i : r(t.stat_rate_from) && r(t.stat_rate_to) && (o.grid_power = {
			import: r(t.stat_rate_from),
			export: r(t.stat_rate_to)
		}), o.grid_power) break;
	}
	let s = i("solar"), c = s.map(a).find(Boolean);
	c && (o.solar_power = c);
	let l = i("home").map(a).find(Boolean);
	l && (o.home_power = l);
	let u = i("battery")[0];
	if (u) {
		let e = r(u.stat_soc), t = a(u);
		(e || t) && (o.battery = {}, e && (o.battery.soc = e), t && (o.battery.power = t), typeof u.capacity == "number" && u.capacity > 0 && (o.battery.capacity = u.capacity), o.battery.name = typeof u.name == "string" && u.name ? u.name : "Battery");
	}
	let d = (t?.prefs?.device_consumption ?? []).filter(an).flatMap((e) => {
		let t = r(e.stat_rate);
		return !t || e.included_in_stat ? [] : [typeof e.name == "string" && e.name ? {
			entity: t,
			name: e.name
		} : t];
	});
	if (d.length && (o.circuits = d), !o.grid_power && !o.solar_power && !o.battery && !o.home_power && !o.circuits) return null;
	let f = i("grid").filter((e) => r(e.stat_energy_from)), p = {};
	if (f.length === 1) {
		let e = r(f[0].stat_energy_from);
		p.grid = {
			entity: e,
			kind: "cumulative"
		};
		let n = r(f[0].stat_cost) || r(t?.info?.cost_sensors?.[e]);
		n && (p.cost = {
			entity: n,
			kind: "cumulative"
		});
	}
	let m = s.filter((e) => r(e.stat_energy_from));
	return o.solar_power && m.length === 1 && (p.solar = r(m[0].stat_energy_from)), Object.keys(p).length && (o.today = p), o.solar_power && s.some((e) => Array.isArray(e.config_entry_solar_forecast) && e.config_entry_solar_forecast.length) && (o.forecast = "energy"), o;
}
function vn(e, t = null) {
	let n = sn(e), r = pn(e, n), i = mn(n), a = {};
	r.length && (a.places = r), i && (a.weather = i);
	let o = gn(e, n, r, i);
	o && (a.climate = o);
	let s = _n(e, t);
	return s && (a.energy = s), a;
}
// src/model/read.ts
var yn = /* @__PURE__ */ new Set([
	"unavailable",
	"unknown",
	"",
	"none"
]);
function bn(e, t) {
	return e.states[t];
}
function R(e, t) {
	let n = e.states[t];
	return n && !yn.has(n.state) ? n : void 0;
}
function xn(e, t) {
	let n = R(e, t);
	if (!n) return null;
	let r = Number(n.state);
	return Number.isFinite(r) ? r : null;
}
function z(e, t) {
	let n = e?.attributes[t];
	return typeof n == "number" && Number.isFinite(n) ? n : null;
}
function B(e, t) {
	let n = e?.attributes[t];
	return typeof n == "string" && n.trim() !== "" ? n : null;
}
function Sn(e, t = 0, n = !1) {
	if (n) return `${String(e).padStart(2, "0")}:${String(t).padStart(2, "0")}`;
	let r = (e + 11) % 12 + 1;
	return (t ? `${r}:${String(t).padStart(2, "0")}` : `${r}`) + (e < 12 ? " AM" : " PM");
}
function Cn(e) {
	return e ? e.entity_id.startsWith("cover.") ? e.state === "open" || e.state === "opening" || e.state === "closing" : e.state === "on" : !1;
}
function wn(e, t = !1) {
	let n = new Date(e);
	return Sn(n.getHours(), n.getMinutes(), t);
}
var Tn = /* @__PURE__ */ new WeakMap();
function En(e, t) {
	let n = e.entities;
	if (!t || e.states[t] || !n) return !1;
	let r = Tn.get(n);
	return r === void 0 && Tn.set(n, r = Object.keys(n).length > 0), r && !n[t];
}
var Dn = (e, t) => B(e.states[t], "unit_of_measurement"), On = {
	mW: .001,
	kW: 1e3,
	MW: 1e6,
	GW: 1e9
}, kn = {
	mWh: .001,
	Wh: 1,
	kWh: 1e3,
	MWh: 1e6,
	GWh: 1e9
};
function An(e, t) {
	let n = xn(e, t), r = On[Dn(e, t) ?? ""];
	return n === null || r === void 0 ? n : n * r;
}
function jn(e, t, n = "kWh") {
	let r = xn(e, t);
	if (r === null) return null;
	let i = Dn(e, t) ?? n;
	if (i === "kWh") return r;
	if (i === "Wh") return r / 1e3;
	let a = kn[i];
	return a === void 0 ? n === "Wh" ? r / 1e3 : r : r * a / 1e3;
}
function Mn(e) {
	let t = e.config?.unit_system?.temperature;
	return typeof t == "string" ? t.endsWith("C") ? "C" : t.endsWith("F") ? "F" : null : null;
}
var Nn = (e) => Mn(e) === "C";
function Pn(e, t) {
	let n = xn(e, t), r = Mn(e), i = Dn(e, t);
	if (n === null || !r || !i) return n;
	let a = i === "K" ? "K" : i.endsWith("C") ? "C" : i.endsWith("F") ? "F" : null;
	if (!a || a === r) return n;
	let o = a === "K" ? n - 273.15 : a === "F" ? (n - 32) * 5 / 9 : n;
	return r === "C" ? o : o * 9 / 5 + 32;
}
var Fn = (e) => {
	let t = e?.config?.currency;
	return typeof t == "string" && /^[A-Z]{3}$/.test(t) ? t : "USD";
}, In = /* @__PURE__ */ new Map(), Ln = (e) => {
	if (!In.has(e)) {
		let t = null;
		try {
			t = new Intl.NumberFormat("en", {
				style: "currency",
				currency: e
			});
		} catch {
			t = null;
		}
		In.set(e, t);
	}
	return In.get(e) ?? null;
};
function Rn(e, t = "USD") {
	if (t === "USD") return `$${e.toFixed(2)}`;
	let n = Ln(t);
	return n ? n.format(e) : `${e.toFixed(2)} ${t}`;
}
function zn(e = "USD") {
	return e === "USD" ? {
		unit: "¢/kWh",
		text: (e) => (Math.round(e * 1e3 + 1e-6) / 10).toFixed(1)
	} : {
		unit: `${Ln(e)?.formatToParts(0).find((e) => e.type === "currency")?.value ?? e}/kWh`,
		text: (e) => e.toFixed(2)
	};
}
var Bn = /* @__PURE__ */ new Map();
function Vn(e) {
	let t = e?.locale, n = t?.time_format;
	if (n === "24") return !0;
	if (n !== "language" && n !== "system") return !1;
	let r = n === "language" ? t?.language : void 0, i = `${n}|${r ?? ""}`;
	if (!Bn.has(i)) {
		let e = "10";
		try {
			e = (/* @__PURE__ */ new Date("January 1, 2023 22:00:00")).toLocaleString(r);
		} catch {
			e = "10";
		}
		Bn.set(i, !e.includes("10"));
	}
	return Bn.get(i);
}
function Hn(e, t) {
	let n = Math.max(0, t.getTime() - Date.parse(e)), r = Math.max(1, Math.floor(n / 6e4));
	if (r < 60) return `${r} min`;
	let i = Math.floor(r / 60);
	return i < 48 ? `${i} h` : `${Math.floor(i / 24)} days`;
}
function V(e) {
	return e.toFixed(1);
}
function H(e) {
	return `${Math.round(e)}\u00b0`;
}
function Un(e) {
	return e.length < 2 ? e.join("") : `${e.slice(0, -1).join(", ")} and ${e[e.length - 1]}`;
}
function Wn(e) {
	return [...new Set(e)];
}
function Gn(e, t, n, r) {
	let i = e.states[t];
	if (!i) return null;
	let a = (e) => Date.parse(e.last_updated || e.last_changed);
	if (yn.has(i.state)) return a(i) || 0;
	if (t.startsWith("cover.")) return null;
	let o = e.entities?.[t]?.device_id, s = t.slice(t.indexOf(".") + 1).replace(/_contact$/, "") + "_", c = 0;
	for (let [n, r] of Object.entries(e.states)) {
		if (!r || yn.has(r.state) || !(n === t || (o ? e.entities?.[n]?.device_id === o : n.slice(n.indexOf(".") + 1).startsWith(s)))) continue;
		let i = a(r);
		i > c && (c = i);
	}
	return c && n.getTime() - c > r * 36e5 ? c : null;
}
// src/model/tariff.ts
var Kn = [
	1,
	2,
	3,
	4,
	5
], qn = (e) => e.from !== null && e.to !== null;
function Jn(e) {
	return e.bands.find((e) => !qn(e)) ?? [...e.bands].sort((e, t) => e.rate - t.rate)[0];
}
function Yn(e) {
	return [...new Set(e.bands.map((e) => e.rate))].sort((e, t) => e - t);
}
function Xn(e, t) {
	let n = Yn(e), r = n.indexOf(t);
	return r <= 0 ? 0 : r === n.length - 1 ? 2 : 1;
}
function Zn(e) {
	let t = e.from, n = e.to;
	return n === t ? [] : n > t ? [[t, n]] : [[t, 24], [0, n]];
}
var Qn = (e, t) => !e.days.length || e.days.includes(t);
function $n(e, t, n = !1) {
	let r = n ? 0 : t.getDay(), i = Jn(e), a = e.bands.filter((e) => e !== i && qn(e) && Qn(e, r)), o = /* @__PURE__ */ new Set([0, 24]);
	for (let e of a) for (let [t, n] of Zn(e)) o.add(t).add(n);
	let s = [...o].sort((e, t) => e - t), c = [];
	for (let t = 0; t + 1 < s.length; t++) {
		let n = s[t], r = s[t + 1], o = i;
		for (let e of a) Zn(e).some(([e, t]) => n >= e && r <= t) && (o = e);
		let l = c[c.length - 1];
		l && l.band === o ? l.to = r : c.push({
			from: n,
			to: r,
			band: o,
			level: Xn(e, o.rate)
		});
	}
	return c;
}
function er(e, t) {
	if (!e) return !1;
	let n = Jn(e);
	return e.bands.some((e) => e !== n && qn(e) && e.rate !== n.rate && Qn(e, t.getDay()));
}
function tr(e) {
	if (!e) return null;
	let t = Jn(e), n = null;
	for (let r of e.bands) qn(r) && r !== t && r.rate > t.rate && (!n || r.rate > n.rate) && (n = r);
	return n;
}
function nr(e) {
	if (!e) return null;
	let t = Jn(e), n = e.bands.filter((e) => qn(e) && e !== t && e.rate > t.rate).map((e) => e.from);
	return n.length ? Math.min(...n) : null;
}
function rr(e, t) {
	let n = t?.holidays;
	if (!n?.entity) return null;
	let r = R(e, n.entity);
	if (!r) return null;
	if (n.attribute) {
		let e = r.attributes[n.attribute];
		return typeof e != "string" || !e.trim() ? null : e.replace(/^\d{4}-\d{2}-\d{2}\s*/, "").trim() || "Holiday";
	}
	if (r.state !== "on") return null;
	let i = r.attributes.message;
	return typeof i == "string" && i.trim() ? i.trim() : "Holiday";
}
function ir(e, t) {
	return {
		bands: [
			{
				name: "Off-peak",
				rate: e.rates.off_peak,
				from: null,
				to: null,
				days: []
			},
			{
				name: "Mid-peak",
				rate: e.rates.mid_peak,
				from: e.midpeak_start,
				to: e.peak_start,
				days: [...Kn]
			},
			{
				name: "Peak",
				rate: e.rates.peak,
				from: e.peak_start,
				to: e.peak_end,
				days: [...Kn]
			}
		],
		daily_charge: e.daily_charge,
		daily_charge_in_bands: !0,
		holidays: t
	};
}
function ar(e) {
	if (!e) return {
		midpeak_start: 0,
		peak_start: 0,
		peak_end: 0,
		rates: {
			off_peak: 0,
			mid_peak: 0,
			peak: 0
		},
		daily_charge: 0
	};
	let t = Jn(e), [n, r] = e.bands.filter((e) => e !== t && qn(e));
	return {
		midpeak_start: n?.from ?? 0,
		peak_start: r?.from ?? n?.to ?? 0,
		peak_end: r?.to ?? 0,
		rates: {
			off_peak: t.rate,
			mid_peak: n?.rate ?? 0,
			peak: r?.rate ?? 0
		},
		daily_charge: e.daily_charge
	};
}
// src/model/config.ts
function or(e) {
	let t = e.slice(e.indexOf(".") + 1).replace(/_/g, " ").trim();
	return t ? t.charAt(0).toUpperCase() + t.slice(1) : e;
}
function sr(e, t) {
	let n = e?.[t]?.attributes.friendly_name;
	return typeof n == "string" && n.trim() ? n.trim() : null;
}
function U(e, ...t) {
	let n = e;
	for (let e of t) {
		if (!A(n)) return;
		n = n[e];
	}
	return n === null ? void 0 : n;
}
var W = (e, ...t) => {
	let n = U(e, ...t);
	return typeof n == "string" ? n : "";
}, cr = (e, ...t) => {
	let n = U(e, ...t);
	return typeof n == "number" ? n : void 0;
};
function lr(e, t, n) {
	let r = Array.isArray(n) ? n : [];
	if (!r.length) return e;
	let i = (e) => {
		let n = r.indexOf(t(e));
		return n < 0 ? r.length : n;
	};
	return e.map((e, t) => ({
		x: e,
		i: t
	})).sort((e, t) => i(e.x) - i(t.x) || e.i - t.i).map((e) => e.x);
}
function ur(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [];
	for (let i of e) {
		let e = n.get(i.entity);
		if (e !== void 0) {
			e !== i.at && nt(`${i.entity} is in two places (${e}, ${i.at}): ${t} uses the first`);
			continue;
		}
		n.set(i.entity, i.at);
		let { at: a, ...o } = i;
		r.push(o);
	}
	return r;
}
function dr(e) {
	let t = (e, t, n) => `${e} ${t} ${n}`, n = /* @__PURE__ */ new Map();
	for (let r of e) n.has(t(r.floor, r.row, r.col)) || n.set(t(r.floor, r.row, r.col), r.name);
	let r = new Set(n.keys()), i = /* @__PURE__ */ new Set();
	return e.map((e) => {
		let a = t(e.floor, e.row, e.col);
		if (!i.has(a)) return i.add(a), e;
		let o = e.row * 3 + e.col;
		for (; r.has(t(e.floor, Math.floor(o / 3), o % 3));) o++;
		let s = Math.floor(o / 3), c = o % 3;
		return r.add(t(e.floor, s, c)), nt(`places ${n.get(a)} and ${e.name} are in one cell (${e.floor}, row ${e.row}, col ${e.col}): ${e.name} moves to row ${s}, col ${c}`), {
			...e,
			row: s,
			col: c
		};
	});
}
var fr = [
	"plan",
	"gauge",
	"grid_in",
	"inverter_out",
	"solar_in",
	"usable",
	"mains",
	"solar_forecast_now",
	"solar_tomorrow",
	"solar_left",
	"solar_forecast",
	"grid_today",
	"cost_today"
];
function pr(e) {
	if (!A(e)) return null;
	let t = Array.isArray(e.bands) ? e.bands : [];
	if (!t.length) return null;
	let n = [...new Set(t.map((e) => e.rate))].sort((e, t) => e - t), r = t.map((e) => {
		let t = e.rate;
		return {
			name: typeof e.name == "string" && e.name ? e.name : t === n[0] ? "Off-peak" : t === n[n.length - 1] ? "Peak" : "Mid-peak",
			rate: t,
			from: cr(e, "from") ?? null,
			to: cr(e, "to") ?? null,
			days: Array.isArray(e.days) ? [...e.days] : []
		};
	}), i = U(e, "holidays");
	return {
		bands: r,
		daily_charge: cr(e, "daily_charge") ?? 0,
		daily_charge_in_bands: U(e, "daily_charge_in_bands") === !0,
		holidays: A(i) && typeof i.entity == "string" && i.entity ? {
			entity: i.entity,
			attribute: typeof i.attribute == "string" ? i.attribute : ""
		} : null
	};
}
function mr(e, t, n) {
	let r = ar(e), i = A(t) ? t : {}, a = (e, t) => e === void 0 ? t : typeof e == "number" ? e : 0, o = i.rates === null ? {
		off_peak: 0,
		mid_peak: 0,
		peak: 0
	} : A(i.rates) ? i.rates : {};
	return ir({
		midpeak_start: a(i.midpeak_start, r.midpeak_start),
		peak_start: a(i.peak_start, r.peak_start),
		peak_end: a(i.peak_end, r.peak_end),
		rates: {
			off_peak: a(o.off_peak, r.rates.off_peak),
			mid_peak: a(o.mid_peak, r.rates.mid_peak),
			peak: a(o.peak, r.rates.peak)
		},
		daily_charge: a(i.daily_charge, r.daily_charge)
	}, e?.holidays ?? (n ? {
		entity: n,
		attribute: "holiday_today"
	} : null));
}
var hr = (e, ...t) => U(e, ...t, "kind") === "cumulative" ? "cumulative" : "daily_total";
function gr(e, t) {
	let n = Zt, r = (t) => A(e[t]) ? e[t] : null, i = r("energy"), a = r("climate"), o = r("music"), s = r("house"), c = r("rest"), l = (e) => ({
		entity: e.entity,
		name: e.name ?? t(e.entity)
	}), u = (e, t) => (U(e, t) ?? []).map(l), d = dr(Array.isArray(e.places) ? e.places : []), f = (e) => lr(ur(d.flatMap((t) => t[e].map((e) => ({
		...l(e),
		at: t.name
	}))), "House"), (e) => e.entity, U(s, "order")), p = f("locks"), m = p[0] ? {
		entity: p[0].entity,
		name: p[0].name
	} : {
		entity: "",
		name: ""
	}, h = lr(d.filter((e) => e.temperature.length).map((e) => ({
		name: e.name,
		entity: [...e.temperature]
	})), (e) => e.name, U(a, "order")), g = lr(ur(d.flatMap((e) => e.speakers.map((t) => ({
		entity: t.entity,
		name: t.name ?? e.name,
		at: e.name
	}))), "Music"), (e) => e.entity, U(o, "order")), _ = [];
	for (let e of d) for (let t of e.speakers) {
		let n = t.name ?? e.name;
		_.some((e) => e.name === n) || _.push({
			name: n,
			floor: e.floor,
			row: e.row,
			col: e.col,
			things: []
		});
	}
	let v = U(i, "battery"), y = W(v, "soc"), b = (U(v, "packs") ?? []).map((e) => ({
		entity: e.soc,
		energy: W(e, "energy"),
		name: typeof e.name == "string" && e.name ? e.name : t(e.soc),
		cycles: W(e, "cycles"),
		temperature: W(e, "temperature"),
		capacity: cr(e, "capacity") ?? 0
	})), x = (e) => ({
		cost: W(i, "today", "bands", e, "cost"),
		used: W(i, "today", "bands", e, "used")
	}), S = W(i, "planner"), C = pr(U(i, "tariff")), w = U(i, "tou") === void 0 ? C : mr(C, U(i, "tou"), S), T = U(i, "grid_power"), E = U(i, "today", "solar"), ee = typeof E == "string" && E !== "integrate" ? E : "", te = U(a, "zones") ?? [], ne = U(a, "thermostat") ?? [], re = (te.length ? te : ne.length ? [{ thermostat: ne }] : []).map((e) => {
		let n = [...e.thermostat];
		return {
			name: typeof e.name == "string" && e.name ? e.name : t(n[0]),
			thermostat: n
		};
	}), ie = U(a, "acs") ?? [];
	return {
		type: typeof e.type == "string" ? e.type : n.type,
		theme: U(e, "theme") ?? n.theme,
		wall: U(e, "wall") ?? n.wall,
		colors: {
			...n.colors,
			...U(e, "colors") ?? {}
		},
		sky_colors: {
			...n.sky_colors,
			...U(e, "sky_colors") ?? {}
		},
		play_room: W(o, "play_room"),
		unlock: U(e, "unlock") ?? n.unlock,
		rest_after: cr(e, "rest_after") ?? n.rest_after,
		paused_hours: cr(o, "paused_hours") ?? n.paused_hours,
		silent_hours: cr(s, "silent_hours") ?? n.silent_hours,
		rail_min_stage: cr(e, "rail_min_stage") ?? n.rail_min_stage,
		height: U(e, "height") ?? n.height,
		waits: {
			lock: cr(e, "waits", "lock") ?? n.waits.lock,
			light: cr(e, "waits", "light") ?? n.waits.light,
			media_player: cr(e, "waits", "media_player") ?? n.waits.media_player
		},
		hold: cr(e, "hold") ?? n.hold,
		backgrounds: e.rest === null || c && c.backgrounds === null ? "" : U(c, "backgrounds") ?? n.backgrounds,
		bg: U(e, "bg") ?? n.bg,
		bg_minutes: cr(c, "bg_minutes") ?? n.bg_minutes,
		entities: {
			plan: S,
			gauge: y,
			grid_in: W(i, "inverter", "ac_in"),
			inverter_out: W(i, "inverter", "ac_out"),
			solar_in: W(i, "solar_power") || W(i, "inverter", "dc_in"),
			usable: W(v, "usable"),
			packs: b,
			ac500_pack: {
				name: typeof U(v, "name") == "string" ? U(v, "name") : y ? t(y) : "",
				capacity: cr(v, "capacity") ?? 0
			},
			mains: W(i, "mains"),
			solar_forecast_now: W(i, "forecast", "now"),
			solar_tomorrow: W(i, "forecast", "tomorrow"),
			solar_left: W(i, "forecast", "remaining"),
			solar_forecast: W(i, "forecast", "today"),
			grid_today: W(i, "today", "grid", "entity"),
			cost_today: W(i, "today", "cost", "entity"),
			cost: {
				off_peak: x("off_peak"),
				mid_peak: x("mid_peak"),
				peak: x("peak")
			},
			circuits: u(i, "circuits"),
			thermostat: [...re[0]?.thermostat ?? []],
			acs: ie.map((e) => l({
				entity: e.entity,
				...e.name ? { name: e.name } : {}
			})),
			rooms: h,
			outside: W(a, "outside"),
			air: {
				co2: W(a, "air", "co2"),
				humidity: W(a, "air", "humidity"),
				aqi: W(a, "air", "aqi")
			},
			players: g,
			doors: f("doors"),
			windows: f("windows"),
			lock: m,
			locks: p,
			lights: f("lights"),
			night_lights: (U(s, "night_lights") ?? []).map((e) => ({ ...e })),
			sun: e.sun === void 0 ? "sun.sun" : W(e, "sun"),
			weather: W(e, "weather")
		},
		energy: {
			topology: U(i, "topology") ?? "",
			grid: typeof T == "string" ? T : "",
			grid_import: W(T, "import"),
			grid_export: W(T, "export"),
			home: W(i, "home_power"),
			battery_power: W(v, "power"),
			battery: !1,
			today: {
				grid: hr(i, "today", "grid"),
				cost: hr(i, "today", "cost"),
				solar: ee ? "meter" : "integrate",
				solar_meter: ee
			},
			forecast: U(i, "forecast") === "energy" ? "energy" : "none",
			tariff: w,
			peak: {
				health: W(i, "peak_shaver", "health"),
				forecast: W(i, "peak_shaver", "peak_end_forecast"),
				summary: W(i, "peak_shaver", "plan_summary")
			}
		},
		climate: {
			zones: re,
			from_mode: ie.filter((e) => e.running_from_mode).map((e) => e.entity)
		},
		music: { provider: U(o, "provider") ?? "auto" },
		places: d.map((e) => ({
			name: e.name,
			floor: e.floor,
			row: e.row,
			col: e.col,
			things: [...new Set([
				...e.doors,
				...e.windows,
				...e.locks,
				...e.lights
			].map((e) => e.entity))]
		})),
		speaker_places: _,
		show: {
			energy: !0,
			climate: !0,
			music: !0,
			house: !0
		}
	};
}
function _r(e, t, n) {
	let r = {
		...e,
		entities: { ...e.entities }
	}, i = (e) => ({
		entity: e.entity,
		name: e.name ?? n(e.entity)
	}), a = (e, t, n) => {
		if (t === void 0) return e;
		if (t === null) return n;
		if (A(e) && A(t) && A(n)) {
			let r = { ...e };
			for (let i of Object.keys(n)) r[i] = a(e[i], t[i], n[i]);
			return r;
		}
		return t;
	}, o = vr(), s = t.entities, c = [
		"circuits",
		"acs",
		"players",
		"doors",
		"windows",
		"lights"
	];
	for (let t of Object.keys(o)) {
		let l = s === null ? null : A(s) ? s[t] : void 0;
		if (l === void 0) continue;
		let u = l;
		l !== null && c.includes(t) ? u = l.map(i) : l !== null && t === "lock" ? u = i(l) : l !== null && t === "packs" ? u = l.map((e) => ({
			entity: e.soc,
			energy: W(e, "energy"),
			name: typeof e.name == "string" && e.name ? e.name : n(e.soc),
			cycles: W(e, "cycles"),
			temperature: W(e, "temperature"),
			capacity: cr(e, "capacity") ?? 0
		})) : l !== null && t === "rooms" ? u = l.map((e) => ({
			name: e.name ?? n(e.entity[0]),
			entity: e.entity
		})) : l !== null && t === "night_lights" && (u = l.map((e) => ({ ...e }))), r.entities[t] = a(e.entities[t], u, o[t]);
	}
	if (s === null || A(s) && s.thermostat !== void 0) {
		let e = r.entities.thermostat;
		r.climate = {
			...r.climate,
			zones: e.length ? [{
				name: n(e[0]),
				thermostat: [...e]
			}] : []
		};
	}
	(s === null || A(s) && s.acs !== void 0) && (r.climate = {
		...r.climate,
		from_mode: r.entities.acs.map((e) => e.entity)
	}), (s === null || A(s) && s.lock !== void 0) && (r.entities.locks = r.entities.lock.entity ? [{ ...r.entities.lock }] : []), t.tou !== void 0 && (r.energy = {
		...e.energy,
		tariff: t.tou === null ? null : mr(e.energy.tariff, t.tou, r.entities.plan)
	});
	let l = (e) => (e ?? []).map((e) => ({
		name: e.name,
		floor: e.floor,
		row: e.row,
		col: e.col,
		things: [...e.things]
	}));
	t.places !== void 0 && (r.places = l(t.places)), t.speaker_places !== void 0 && (r.speaker_places = l(t.speaker_places));
	let u = Zt;
	return t.play_room !== void 0 && (r.play_room = t.play_room ?? ""), t.paused_hours !== void 0 && (r.paused_hours = t.paused_hours ?? u.paused_hours), t.silent_hours !== void 0 && (r.silent_hours = t.silent_hours ?? u.silent_hours), t.backgrounds !== void 0 && (r.backgrounds = t.backgrounds ?? ""), t.bg_minutes !== void 0 && (r.bg_minutes = t.bg_minutes ?? u.bg_minutes), r;
}
function vr() {
	let e = {
		cost: "",
		used: ""
	};
	return {
		plan: "",
		gauge: "",
		grid_in: "",
		inverter_out: "",
		solar_in: "",
		usable: "",
		packs: [],
		ac500_pack: {
			name: "",
			capacity: 0
		},
		mains: "",
		solar_forecast_now: "",
		solar_tomorrow: "",
		solar_left: "",
		solar_forecast: "",
		grid_today: "",
		cost_today: "",
		cost: {
			off_peak: { ...e },
			mid_peak: { ...e },
			peak: { ...e }
		},
		circuits: [],
		thermostat: [],
		acs: [],
		rooms: [],
		outside: "",
		air: {
			co2: "",
			humidity: "",
			aqi: ""
		},
		players: [],
		doors: [],
		windows: [],
		lock: {
			entity: "",
			name: ""
		},
		locks: [],
		lights: [],
		night_lights: [],
		sun: "",
		weather: ""
	};
}
function yr(e, t) {
	let n = e.entities;
	!n.players.length && e.play_room && (n.players = [{
		entity: e.play_room,
		name: or(e.play_room)
	}]);
	let r = e.energy = {
		...e.energy,
		today: { ...e.energy.today }
	};
	r.topology ||= n.grid_in || n.inverter_out ? "inline_inverter" : "grid_tied", r.battery = !!(n.gauge || n.packs.length || n.usable || r.battery_power), r.forecast !== "energy" && (r.forecast = n.solar_forecast_now || n.solar_forecast || n.solar_left || n.solar_tomorrow ? "sensors" : "none");
	let i = {
		energy: fr.some((e) => !!n[e]) || n.packs.length > 0 || n.circuits.length > 0 || !!(r.grid || r.grid_import || r.grid_export || r.home || r.battery_power || r.today.solar_meter),
		climate: n.thermostat.length > 0 || n.acs.length > 0 || n.rooms.length > 0,
		music: n.players.length > 0,
		house: n.doors.length > 0 || n.windows.length > 0 || n.lights.length > 0 || n.locks.length > 0 || !!n.lock.entity
	}, a = {};
	for (let e of [
		"energy",
		"climate",
		"music",
		"house"
	]) a[e] = t[e] !== null && i[e];
	let o = vr(), s = (...e) => {
		for (let t of e) n[t] = o[t];
	};
	return a.energy || (s(...fr, "packs", "ac500_pack", "cost", "circuits"), e.energy = {
		...r,
		grid: "",
		grid_import: "",
		grid_export: "",
		home: "",
		battery_power: "",
		battery: !1,
		today: {
			grid: "daily_total",
			cost: "daily_total",
			solar: "integrate",
			solar_meter: ""
		},
		forecast: "none",
		tariff: null
	}), a.climate || (s("thermostat", "acs", "rooms", "outside", "air"), e.climate = {
		zones: [],
		from_mode: []
	}), a.music ? e.play_room ||= n.players[0].entity : (s("players"), e.speaker_places = [], e.play_room = ""), a.house || s("doors", "windows", "lock", "locks", "lights", "night_lights"), e.show = a, e;
}
var br = {
	places: [
		"doors",
		"windows",
		"lock",
		"lights",
		"players",
		"rooms"
	],
	weather: ["weather"],
	climate: [
		"thermostat",
		"acs",
		"outside",
		"air"
	],
	energy: [
		...fr,
		"packs",
		"ac500_pack",
		"cost",
		"circuits"
	]
};
function xr(e, t) {
	let n = (e) => A(e) && typeof e.name == "string" ? e.name.trim().toLowerCase() : null, r = (Array.isArray(e) ? e : []).map((e) => A(e) ? { ...e } : e);
	for (let e of Array.isArray(t) ? t : [t]) {
		let t = n(e), i = t ? r.findIndex((e) => n(e) === t) : -1;
		if (i < 0 || !A(e)) r.push(e);
		else if (e.remove === !0) r.splice(i, 1);
		else {
			let { remove: t, name: n, ...a } = e;
			r[i] = {
				...r[i],
				...a
			};
		}
	}
	return r;
}
function Sr(e) {
	let t = A(e) ? e : {}, n = t.preset, r = en;
	typeof n == "string" && n && Object.prototype.hasOwnProperty.call(Qt, n) ? r = n : n != null && nt(`preset ${JSON.stringify(n)} is not one of ${Object.keys(Qt).join(", ")}: ${en} is used`);
	let i = t.discover;
	i != null && typeof i != "boolean" && nt("discover should be true or false (ignored)");
	let a = i === !0 || (i == null || typeof i != "boolean") && n == null, o = Object.keys(Zt.colors), s = Object.keys(Zt.sky_colors), c = t.merge;
	c != null && typeof c != "boolean" && nt("merge should be true or false (ignored)");
	let l = t, u;
	if (c === !0 && t.places !== void 0 && t.places !== null) {
		let e = Qt[r]?.places;
		if (Array.isArray(e) && e.length) l = {
			...t,
			places: xr(e, t.places)
		};
		else {
			u = t.places;
			let { places: e, ...n } = t;
			l = n;
		}
	}
	let d = Gt(Qt[r], o, s), f = Gt(l, o, s), p = Kt(d.v2, f.v2), m = Kt(d.old, f.old), h = m.entities;
	return {
		r: t,
		colorNames: o,
		skyNames: s,
		v2: p,
		old: m,
		open: a ? tn.filter((e) => (p[e] === void 0 || c === !0 && e !== "places" && d.v2[e] === void 0 && A(f.v2[e])) && h !== null && !(A(h) && br[e].some((e) => h[e] !== void 0)) && (e !== "places" || m.places === void 0 && m.speaker_places === void 0) && (e !== "energy" || m.tou === void 0)) : [],
		pending: u
	};
}
function Cr(e) {
	return Sr(e).open;
}
function wr(e, t, n) {
	let { colorNames: r, skyNames: i, v2: a, old: o, open: s, pending: c } = Sr(e);
	if (s.length && n) {
		let e = Gt(n, r, i).v2;
		for (let t of s) e[t] !== void 0 && e[t] !== null && (a[t] = a[t] === void 0 ? e[t] : Kt(e[t], a[t]));
	}
	if (c !== void 0) {
		let e = Gt({ places: xr(s.includes("places") && A(n) && Array.isArray(n.places) ? n.places : [], c) }, r, i);
		e.v2.places === void 0 ? e.old.places !== void 0 && (o.places = e.old.places) : a.places = e.v2.places;
	}
	let l = (e) => t?.(e) ?? or(e);
	return yr(_r(gr(a, l), o, l), a);
}
var Tr = /* @__PURE__ */ new WeakMap();
function Er(e) {
	let t = Tr.get(e);
	if (t) return t;
	let n = e.entities, r = [], i = /* @__PURE__ */ new Set(), a = (e, t) => {
		t && !i.has(t) && (i.add(t), r.push({
			key: e,
			id: t
		}));
	}, o = (t, n) => {
		let r = e.places.find((e) => e.things.includes(t));
		return r ? `places[${r.name}].${n}` : `house.${n}`;
	};
	n.doors.forEach((e) => a(o(e.entity, "doors"), e.entity)), n.windows.forEach((e) => a(o(e.entity, "windows"), e.entity)), n.locks.forEach((e) => a(o(e.entity, "lock"), e.entity)), n.lights.forEach((e) => a(o(e.entity, "lights"), e.entity)), n.night_lights.forEach((e) => a("house.night_lights", e.entity)), n.rooms.forEach((e) => e.entity.forEach((t) => a(`places[${e.name}].temperature`, t))), n.players.forEach((e) => a(`speakers (${e.name})`, e.entity)), a("music.play_room", e.play_room), n.thermostat.forEach((e) => a("climate.thermostat", e)), e.climate.zones.forEach((e, t) => e.thermostat.forEach((e) => a(`climate.zones[${t}].thermostat`, e))), n.acs.forEach((e) => a("climate.acs", e.entity)), a("climate.outside", n.outside);
	for (let e of [
		"co2",
		"humidity",
		"aqi"
	]) a(`climate.air.${e}`, n.air[e]);
	let s = e.energy, c = [
		["planner", n.plan],
		["peak_shaver.health", s.peak.health],
		["peak_shaver.peak_end_forecast", s.peak.forecast],
		["peak_shaver.plan_summary", s.peak.summary],
		["inverter.ac_in", n.grid_in],
		["inverter.ac_out", n.inverter_out],
		[s.topology === "grid_tied" ? "solar_power" : "inverter.dc_in", n.solar_in],
		["mains", n.mains],
		["grid_power", s.grid],
		["grid_power.import", s.grid_import],
		["grid_power.export", s.grid_export],
		["home_power", s.home],
		["battery.power", s.battery_power],
		["today.solar", s.today.solar_meter],
		["tariff.holidays", s.tariff?.holidays?.entity ?? ""],
		["battery.soc", n.gauge],
		["battery.usable", n.usable],
		["forecast.now", n.solar_forecast_now],
		["forecast.today", n.solar_forecast],
		["forecast.remaining", n.solar_left],
		["forecast.tomorrow", n.solar_tomorrow],
		["today.grid", n.grid_today],
		["today.cost", n.cost_today]
	];
	for (let e of [
		"off_peak",
		"mid_peak",
		"peak"
	]) c.push([`today.bands.${e}.cost`, n.cost[e].cost], [`today.bands.${e}.used`, n.cost[e].used]);
	n.packs.forEach((e, t) => {
		for (let [n, r] of [
			["soc", e.entity],
			["energy", e.energy],
			["cycles", e.cycles],
			["temperature", e.temperature]
		]) c.push([`battery.packs[${t}].${n}`, r]);
	}), n.circuits.forEach((e) => c.push(["circuits", e.entity]));
	for (let [e, t] of c) a(`energy.${e}`, t);
	return a("weather", n.weather), a("sun", n.sun), Tr.set(e, r), r;
}
function Dr(e, t, n) {
	let r = new URLSearchParams(e), i, a = {};
	if (r.get("wall") === "0") i = null;
	else if ([
		"wall",
		"room",
		"unlock",
		"rest",
		"bg"
	].some((e) => r.has(e))) {
		for (let e of [
			"wall",
			"room",
			"unlock",
			"rest",
			"bg"
		]) r.has(e) && (a[e] = r.get(e) ?? "");
		i = JSON.stringify(a);
	} else if (t) try {
		a = JSON.parse(t);
	} catch {
		a = {};
	}
	let o = {};
	if (a.wall !== void 0 && (o.wall = a.wall !== "0"), a.room) {
		let e = a.room.toLowerCase().replace(/[^a-z]/g, ""), t = n.find((t) => t.name.toLowerCase().replace(/[^a-z]/g, "") === e);
		t && (o.play_room = t.entity);
	}
	return a.unlock !== void 0 && (o.unlock = a.unlock !== "0"), a.rest && Number(a.rest) > 0 && (o.rest_after = Number(a.rest)), a.bg !== void 0 && (o.bg = a.bg !== "0"), {
		over: o,
		keep: i
	};
}
// src/model/editor.ts
var Or = /* @__PURE__ */ new WeakMap(), kr = (e) => Or.get(e)?.label ?? e.title ?? e.name, Ar = (e) => Or.get(e)?.helper ?? "";
function G(e, t, n, r, i = {}) {
	let a = {
		name: e,
		selector: t,
		...i
	};
	return Or.set(a, {
		label: n,
		...r ? { helper: r } : {}
	}), a;
}
function K(e, t, n, r, i = !1) {
	let a = {
		name: e,
		type: "expandable",
		title: t,
		schema: r,
		...i ? { flatten: !0 } : {}
	};
	return Or.set(a, {
		label: t,
		helper: n
	}), a;
}
var q = (e, t = !1) => ({ entity: {
	...e ? { filter: e } : {},
	...t ? { multiple: !0 } : {}
} }), jr = (e) => ({
	domain: "sensor",
	...e ? { device_class: e } : {}
}), Mr = jr("power"), Nr = jr("energy"), Pr = jr("temperature"), Fr = [{
	domain: "binary_sensor",
	device_class: [
		"door",
		"garage_door",
		"opening"
	]
}, { domain: "cover" }], Ir = [{
	domain: "binary_sensor",
	device_class: ["window", "opening"]
}], Lr = [{ domain: "cover" }, {
	domain: "binary_sensor",
	device_class: [
		"garage_door",
		"door",
		"opening"
	]
}], Rr = [{ domain: "light" }, { domain: "switch" }], zr = { domain: "media_player" }, Br = { domain: "climate" }, J = (e, t, n = 1, r) => ({ number: {
	min: e,
	...t === void 0 ? {} : { max: t },
	step: n,
	mode: "box",
	...r ? { unit_of_measurement: r } : {}
} }), Vr = (e, t = {}) => ({ select: {
	mode: "dropdown",
	options: e.map(([e, t]) => ({
		value: e,
		label: t
	})),
	...t
} }), Hr = { text: {} }, Ur = { boolean: {} }, Wr = (e, t, n, r = !0) => ({ object: {
	fields: e,
	multiple: r,
	...t ? { label_field: t } : {},
	...n ? { description_field: n } : {}
} }), Y = (e, t, n, r = !1) => ({
	selector: e,
	label: t,
	...n ? { description: n } : {},
	...r ? { required: r } : {}
}), Gr = K("rooms", "Rooms", "Where things are. Each room carries its doors, windows, lights, locks, temperature and speakers, and House, Climate and Music draw from them. Rooms set here replace the ones Hearth has, unless Change, not replace is on.", [G("places", Wr({
	name: Y(Hr, "Name", void 0, !0),
	floor: Y(Vr([
		["main", "Main floor"],
		["upstairs", "Upstairs"],
		["basement", "Basement"]
	]), "Floor", "Empty: the main floor (or, changing a room, its own)."),
	row: Y(J(0, 9), "Row", "0 is the front of the house, counting back."),
	col: Y(J(0, 2), "Column", "Facing the front door: 0 left, 1 middle, 2 right."),
	doors: Y(q(Fr, !0), "Doors", "Door sensors, and covers that open like a door. Each is drawn with Home Assistant's name for it (a name written in YAML is kept)."),
	windows: Y(q(Ir, !0), "Windows", "Window sensors."),
	garage: Y(q(Lr, !0), "Garage doors", "A garage door's cover or sensor; it counts as a door."),
	lights: Y(q(Rr, !0), "Lights", "Lights, and switches that work a light."),
	lock: Y(q({ domain: "lock" }, !0), "Locks", "The House tile's lock is the first."),
	temperature: Y(q(Pr, !0), "Temperature", "The room's temperature for Climate; with several, the first that reads."),
	speakers: Y(q(zr, !0), "Speakers", "Its speakers for Music (a speaker's room is this room)."),
	remove: Y(Ur, "Remove", "With Change, not replace: take this room away.")
}, "name", "floor"), "Rooms", "Two rooms in one spot: the later moves to the next free one on its floor.")], !0), Kr = Vr([["cumulative", "Only grows (most energy meters)"], ["daily_total", "Starts again at midnight"]]), qr = (e, t, n, r) => K(e, t, r, [G("entity", q(n), "Sensor"), G("kind", Kr, "How it counts", "Empty: starts again at midnight.")]), Jr = (e, t) => K(e, t, "Cost sensors, one per price band.", [G("cost", q(jr()), "Spent today"), G("used", q(Nr), "Bought today")]), Yr = K("energy", "Energy", "Power now and what today cost. Anything set here replaces what Hearth finds in the Energy dashboard.", [
	G("topology", Vr([["grid_tied", "Grid-tied: the grid, panels and battery all feed the house"], ["inline_inverter", "An inverter between the grid and the house"]]), "How power flows", "Empty: grid-tied, unless an inverter is set below."),
	K("grid_power", "Grid", "One sensor, plus while buying and minus while selling; or two sensors, one each way.", [
		G("entity", q(Mr), "Grid power"),
		G("import", q(Mr), "Buying", "Only with two sensors."),
		G("export", q(Mr), "Selling", "Only with two sensors.")
	]),
	G("solar_power", q(Mr), "Solar power", "What the panels make now."),
	G("home_power", q(Mr), "House power", "What the house uses now. Empty: the grid, solar and battery added up."),
	K("battery", "Battery", "No charge and no power: no battery is drawn.", [
		G("soc", q(jr("battery")), "Charge", "The battery's charge, in %."),
		G("power", q(Mr), "Battery power", "Plus while it gives power, minus while it charges."),
		G("capacity", J(0, void 0, .1, "kWh"), "Size", "kWh when full."),
		G("name", Hr, "Name", "What its row is called."),
		G("usable", q(jr()), "Energy left", "kWh still to use, if a sensor says so."),
		G("packs", Wr({
			soc: Y(q(jr("battery")), "Charge", void 0, !0),
			name: Y(Hr, "Name"),
			capacity: Y(J(0, void 0, .01, "kWh"), "Size", "kWh when full."),
			energy: Y(q(jr()), "Stored energy"),
			cycles: Y(q(jr()), "Cycles"),
			temperature: Y(q(Pr), "Temperature")
		}, "name", "soc"), "More packs", "Other batteries, each with its own charge.")
	]),
	G("circuits", Wr({
		entity: Y(q(Mr), "Power sensor", void 0, !0),
		name: Y(Hr, "Name", "Empty: Home Assistant's name.")
	}, "entity", "name"), "Circuits", "What single circuits or devices use now."),
	K("today", "Today so far", "Meters for today's totals.", [
		qr("grid", "Bought from the grid", Nr, "An energy meter for what came from the grid."),
		qr("cost", "Spent", jr(), "A sensor for what the grid cost."),
		G("solar", q(Nr), "Solar made", "An energy meter for the panels. Empty: Hearth adds up the panels' power."),
		K("bands", "By price band", "Cost and energy sensors per band.", [
			Jr("off_peak", "Off-peak"),
			Jr("mid_peak", "Mid-peak"),
			Jr("peak", "Peak")
		])
	]),
	K("forecast", "Solar forecast", "Home Assistant's own forecast, or four forecast sensors (Solcast's).", [
		G("energy", Ur, "Use the Energy dashboard's forecast"),
		G("now", q(Mr), "Power now"),
		G("today", q(Nr), "Today"),
		G("remaining", q(Nr), "Still to come today"),
		G("tomorrow", q(Nr), "Tomorrow")
	]),
	K("tariff", "Prices", "None: no prices and no cost words.", [
		G("bands", Wr({
			name: Y(Hr, "Name"),
			rate: Y(J(0, void 0, 1e-4), "Price per kWh", void 0, !0),
			from: Y(J(0, 24, .25), "From", "An hour (16.5 is 4:30 PM). No hours: every hour no other band holds."),
			to: Y(J(0, 24, .25), "To", "Before From: it runs past midnight."),
			days: Y(Vr([
				["weekdays", "Weekdays"],
				["weekends", "Weekends"],
				["mon", "Monday"],
				["tue", "Tuesday"],
				["wed", "Wednesday"],
				["thu", "Thursday"],
				["fri", "Friday"],
				["sat", "Saturday"],
				["sun", "Sunday"]
			], {
				multiple: !0,
				mode: "list"
			}), "Days", "None: every day.")
		}, "name", "rate"), "Price bands"),
		G("daily_charge", J(0, void 0, .01), "Daily charge", "A fixed charge each day."),
		G("daily_charge_in_bands", Ur, "The band sensors include it", "The cost sensors by band already carry the daily charge."),
		K("holidays", "Holidays", "A holiday is priced as a Sunday.", [G("entity", q(null), "Entity", "On on a holiday, or with an attribute naming it."), G("attribute", Hr, "Attribute", "The attribute that names today's holiday (empty: the entity on).")])
	]),
	K("inverter", "Inverter", "Only for an inverter between the grid and the house.", [
		G("ac_in", q(Mr), "From the grid"),
		G("ac_out", q(Mr), "To the house"),
		G("dc_in", q(Mr), "From the panels")
	]),
	G("mains", q(Mr), "Whole house at the meter", "Only with an inverter: what the whole house draws at the meter."),
	G("planner", q(jr()), "Peak Shaver plan", "A planner sensor: its sentences, warnings and holidays.")
]), Xr = K("climate", "Climate", "Heating, cooling and the rooms' temperatures. Anything set here replaces what Hearth finds.", [
	G("thermostat", q(Br, !0), "Thermostat", "One zone. Several: the first that answers (one thermostat seen through two integrations)."),
	G("zones", Wr({
		name: Y(Hr, "Name", "Empty: Home Assistant's name."),
		thermostat: Y(q(Br, !0), "Thermostat", "Several: the first that answers.", !0)
	}, "name"), "Zones", "Several zones, each with its own thermostat (instead of Thermostat)."),
	G("acs", Wr({
		entity: Y(q(Br), "Air conditioner", void 0, !0),
		name: Y(Hr, "Name", "Empty: Home Assistant's name."),
		running_from_mode: Y(Ur, "Cooling when set to cool", "For one that never says whether it is running.")
	}, "entity", "name"), "Air conditioners"),
	G("outside", q(Pr), "Outside temperature", "Empty: the weather's."),
	K("air", "Air", "Readings shown under the first room.", [
		G("co2", q(jr("carbon_dioxide")), "CO2"),
		G("humidity", q(jr("humidity")), "Humidity"),
		G("aqi", q(jr("aqi")), "Air quality index")
	]),
	G("order", { text: { multiple: !0 } }, "Room order", "Room names in the order Climate lists them; the first shows the air.")
]), Zr = K("music", "Music", "The speakers themselves are in Rooms.", [
	G("provider", Vr([
		["auto", "Found out for each speaker"],
		["sonos", "Sonos: favorites, groups, the TV's sound"],
		["basic", "Other: play, pause, next and volume"]
	]), "Speakers are"),
	G("play_room", q(zr), "Plays first in", "Where the resting screen's favorites play. Empty: the first speaker."),
	G("paused_hours", J(0, void 0, .5, "h"), "Paused counts for", "How long a paused speaker still shows as paused.", { default: 6 }),
	G("order", q(zr, !0), "Speaker order", "Which speakers Music names first.")
]), Qr = K("house", "House", "Doors, windows, locks and lights come from Rooms.", [
	G("night_lights", Wr({
		entity: Y(q(Rr), "Light", void 0, !0),
		before_sunset: Y(J(0, 12, .5, "h"), "On before sunset"),
		after_sunrise: Y(J(0, 12, .5, "h"), "Off after sunrise")
	}, "entity"), "Night lights", "Lights meant to be on at night (a porch light): on in their hours is not left on."),
	G("silent_hours", J(1, void 0, 1, "h"), "A silent sensor steps aside after", "A door or window sensor that has not reported for this long is left out until it reports.", { default: 12 }),
	G("order", q(null, !0), "Order", "Which doors, windows and lights House names first.")
]), $r = K("rest", "Resting screen", "Pictures behind the clock.", [G("backgrounds", Hr, "Picture folder", "A folder in Home Assistant's Media (media-source://media_source/local/hearth), or starter: the starter set, online."), G("bg_minutes", J(1, void 0, 1, "min"), "Each picture stays", void 0, { default: 15 })]), ei = (e) => e.map((e) => G(e, Hr, e, void 0)), ti = K("device", "Screen", "How the card looks and behaves. A wall tablet can also set some in its address (?wall=1&room=kitchen).", [
	G("theme", Vr([
		["auto", "As Home Assistant"],
		["dark", "Dark"],
		["light", "Light"]
	]), "Theme"),
	G("wall", Ur, "Wall tablet", "Bigger targets; goes back to rest when left alone."),
	G("unlock", Ur, "May unlock", "Off: this card never unlocks a lock."),
	G("bg", Ur, "Pictures", "Off: no pictures behind the clock."),
	G("rest_after", J(5, void 0, 5, "s"), "Rest after", "On a wall tablet: seconds untouched before it rests.", { default: 60 }),
	G("hold", J(.2, 2, .1, "s"), "Hold for a menu", void 0, { default: .5 }),
	K("waits", "Waiting for an answer", "Seconds a tapped thing may take before Hearth says it did not answer.", [
		G("lock", J(1, 120, 1, "s"), "Locks", void 0, { default: 20 }),
		G("light", J(1, 120, 1, "s"), "Lights", void 0, { default: 6 }),
		G("media_player", J(1, 120, 1, "s"), "Speakers", void 0, { default: 10 })
	]),
	G("height", Hr, "Height", "The card's height in CSS (100vh). Empty: down to the bottom of the window."),
	G("rail_min_stage", J(0, void 0, 10, "px"), "Side rail from", "Tiles move to a side rail only when the picture beside them gets this much width.", { default: 540 }),
	K("colors", "Tile colours", "Each as #rrggbb.", ei(Object.keys(Yt))),
	K("sky_colors", "Weather colours", "Each sky's colour, as #rrggbb.", ei(Object.keys(Xt)))
], !0), ni = [
	G("preset", Vr(Object.entries($t)), "Start from", "Empty: nothing, and Hearth finds the house in Home Assistant."),
	G("discover", Ur, "Find the rest in Home Assistant", "Fill each part left empty from Home Assistant's floors, areas and Energy dashboard; things added there later appear by themselves. On unless a house to start from is chosen."),
	G("weather", q({ domain: "weather" }), "Weather", "The days ahead, the sky's colour and the outside temperature."),
	G("sun", q({ domain: "sun" }), "Sun", "When night lights are meant to be on."),
	G("merge", Ur, "Change, not replace", "On: what is set here changes what Hearth has (found in Home Assistant, or the house it starts from) instead of replacing it: a section key by key, a room by its name (Remove takes it away, a new name adds one). Off: a section or the rooms set here replace what Hearth has."),
	Gr,
	Yr,
	Xr,
	Zr,
	Qr,
	$r,
	ti
], ri = {
	discover: "Fill each part left empty from Home Assistant's floors, areas and Energy dashboard; things added there later appear by themselves.",
	merge: "On: what is set here changes what Hearth found in Home Assistant instead of replacing it: a section key by key, a room by its name (Remove takes it away, a new name adds one). Off: a section or the rooms set here replace what Hearth found."
};
function ii(e) {
	return e > 1 ? ni : ni.filter((e) => e.name !== "preset").map((e) => e.name in ri ? G(e.name, e.selector ?? {}, kr(e), ri[e.name]) : e);
}
var ai = ii(Object.keys($t).length), oi = {
	"climate.zones": "thermostat",
	"climate.acs": "entity",
	"energy.circuits": "entity",
	"energy.battery.packs": "soc",
	"house.night_lights": "entity"
}, si = {
	sunday: ["sun"],
	monday: ["mon"],
	tuesday: ["tue"],
	wednesday: ["wed"],
	thursday: ["thu"],
	friday: ["fri"],
	saturday: ["sat"],
	"every day": [
		"mon",
		"tue",
		"wed",
		"thu",
		"fri",
		"sat",
		"sun"
	],
	daily: [
		"mon",
		"tue",
		"wed",
		"thu",
		"fri",
		"sat",
		"sun"
	],
	all: [
		"mon",
		"tue",
		"wed",
		"thu",
		"fri",
		"sat",
		"sun"
	]
}, ci = (e) => {
	let t = typeof e == "string" ? /^(\d{1,2}):(\d{2})$/.exec(e.trim()) : null;
	return t ? Number(t[1]) + Number(t[2]) / 60 : e;
}, li = (e) => Array.isArray(e) ? e : [e], ui = (e) => Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0 && e !== "")), di = {
	discover: { to: (e, t) => typeof e == "boolean" ? e : t.preset === void 0 || t.preset === null },
	unlock: { to: (e) => typeof e != "boolean" || e },
	bg: { to: (e) => typeof e != "boolean" || e },
	preset: { from: (e) => e === "" ? void 0 : e },
	"energy.grid_power": {
		to: (e) => typeof e == "string" ? { entity: e } : e,
		from: (e) => {
			if (!A(e)) return e;
			if (typeof e.entity == "string" && e.entity) return e.entity;
			let t = ui({
				import: e.import,
				export: e.export
			});
			return Object.keys(t).length ? t : void 0;
		}
	},
	"energy.forecast": {
		to: (e) => e === "energy" ? { energy: !0 } : e,
		from: (e) => {
			if (!A(e)) return e;
			if (e.energy === !0) return "energy";
			let { energy: t, ...n } = e, r = ui(n);
			return Object.keys(r).length ? r : void 0;
		}
	},
	"energy.today.solar": { to: (e) => e === "integrate" ? void 0 : e },
	"energy.today.grid": { to: (e) => typeof e == "string" ? { entity: e } : e },
	"energy.today.cost": { to: (e) => typeof e == "string" ? { entity: e } : e },
	"energy.tariff.holidays": { to: (e) => typeof e == "string" ? { entity: e } : e },
	"energy.tariff.bands[].from": { to: ci },
	"energy.tariff.bands[].to": { to: ci },
	"energy.tariff.bands[].days": { to: (e) => [...new Set(li(e).flatMap((e) => typeof e == "string" ? si[e.trim().toLowerCase()] ?? [e.trim().toLowerCase()] : [e]))] }
}, fi = /* @__PURE__ */ new WeakMap(), pi = (e) => typeof e == "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(e), mi = (e) => A(e) && typeof e.entity == "string" ? e.entity : e;
function hi(e, t, n, r) {
	if (A(e.entity)) {
		if (e.entity.multiple) return li(t).map(mi).filter((e) => e != null);
		let n = mi(t);
		return typeof n == "string" && n ? n : void 0;
	}
	if (A(e.select) && e.select.multiple || A(e.text) && e.text.multiple) return li(t);
	let i = e.object;
	if (A(i) && A(i.fields)) {
		let e = gi(i.fields), a = (i.multiple ? li(t) : [t]).filter((e) => e != null).map((t) => {
			let i = A(t) ? t : oi[n] ? { [oi[n]]: t } : {}, a = vi(e, i, `${n}[]`, r);
			return fi.set(a, t), a;
		});
		return i.multiple ? a : a[0];
	}
	return A(e.number) ? typeof t == "number" ? t : void 0 : A(e.boolean) ? typeof t == "boolean" ? t : void 0 : A(e.text) || A(e.select) ? typeof t == "string" ? t : void 0 : t;
}
var gi = (e) => Object.entries(e).map(([e, t]) => ({
	name: e,
	selector: t.selector
})), _i = (e, t) => e ? `${e}.${t}` : t;
function vi(e, t, n, r) {
	let i = { ...t };
	for (let a of e) {
		if (a.type === "expandable") {
			if (a.flatten) {
				Object.assign(i, vi(a.schema ?? [], i, n, r));
				continue;
			}
			let e = _i(n, a.name), o = di[e]?.to ? di[e].to(t[a.name], r) : t[a.name];
			A(o) ? i[a.name] = vi(a.schema ?? [], o, e, r) : delete i[a.name];
			continue;
		}
		let e = _i(n, a.name), o = di[e], s = o?.to ? o.to(t[a.name], r) : t[a.name], c = s == null ? void 0 : hi(a.selector ?? {}, s, e, r);
		c === void 0 ? delete i[a.name] : i[a.name] = c;
	}
	return i;
}
function yi(e) {
	return vi(ai, A(e) ? e : {}, "", A(e) ? e : {});
}
var bi = /* @__PURE__ */ new WeakMap();
(function e(t, n) {
	for (let r of t) r.type === "expandable" ? e(r.schema ?? [], r.flatten ? n : _i(n, r.name)) : bi.set(r, _i(n, r.name));
})(ai, "");
function xi(e, t) {
	if (e === t) return !0;
	if (Array.isArray(e) && Array.isArray(t)) return e.length === t.length && e.every((e, n) => xi(e, t[n]));
	if (A(e) && A(t)) {
		let n = Object.keys(e).filter((t) => e[t] !== void 0), r = Object.keys(t).filter((e) => t[e] !== void 0);
		return n.length === r.length && n.every((n) => xi(e[n], t[n]));
	}
	return !1;
}
function Si(e, t, n, r) {
	if (xi(t, n)) return e;
	let i;
	if (n == null || n === "") i = void 0;
	else if (Array.isArray(n)) i = Ci(e, Array.isArray(t) ? t : [], n, r);
	else if (A(n)) {
		let a = A(e) ? { ...e } : {}, o = A(t) ? t : {};
		for (let t of /* @__PURE__ */ new Set([...Object.keys(o), ...Object.keys(n)])) {
			let i = Si(A(e) ? e[t] : void 0, o[t], n[t], _i(r, t));
			i === void 0 ? delete a[t] : a[t] = i;
		}
		i = Object.keys(a).length ? a : void 0;
	} else i = n;
	let a = di[r];
	return a?.from ? a.from(i) : i;
}
function Ci(e, t, n, r) {
	let i = e == null ? [] : li(e), a = n.map((e, a) => {
		if (A(e) && fi.has(e)) return fi.get(e);
		if (typeof e == "string") return i.find((t) => A(t) && t.entity === e) ?? e;
		if (A(e)) {
			let n = [
				"name",
				"entity",
				"thermostat",
				"soc"
			].find((t) => e[t] !== void 0), a = n ? t.findIndex((t) => A(t) && xi(t[n], e[n])) : -1;
			if (a >= 0 && A(t[a])) return Si(fi.get(t[a]) ?? i[a], t[a], e, `${r}[]`);
		}
		return A(e) && n.length === t.length && A(t[a]) ? Si(fi.get(t[a]) ?? i[a], t[a], e, `${r}[]`) : Si(void 0, void 0, e, `${r}[]`);
	}).filter((e) => e !== void 0);
	return a.length ? a : void 0;
}
function wi(e, t, n) {
	let r = Si(e, t, n, "");
	return A(r) ? r : { type: e.type };
}
function Ti(e, t) {
	if ("backgrounds" in e) return {
		...e,
		backgrounds: t
	};
	let n = yi(e), r = JSON.parse(JSON.stringify(n)), i = (function e(t) {
		for (let n of t) {
			let t = n.type === "expandable" ? e(n.schema ?? []) : n.name === "backgrounds" ? n : void 0;
			if (t) return t;
		}
	})(ai), a = bi.get(i).split("."), o = r;
	for (let e of a.slice(0, -1)) o = A(o[e]) ? o[e] : o[e] = {};
	return o[a[a.length - 1]] = t, wi(e, n, r);
}
var Ei = (e) => {
	let t = e.entity;
	return !A(t) || !t.filter ? null : li(t.filter).flatMap((e) => A(e) ? li(e.domain) : []).filter((e) => typeof e == "string");
};
function Di(e, t, n, r) {
	for (let i of e) {
		if (i.type === "expandable") {
			i.flatten ? Di(i.schema ?? [], t, n, r) : A(t[i.name]) && Di(i.schema ?? [], t[i.name], _i(n, i.name), r);
			continue;
		}
		let e = t[i.name];
		if (e === void 0) continue;
		let a = i.selector ?? {}, o = _i(n, i.name).replace(/^energy\.grid_power\.entity$/, "energy.grid_power"), s = a.object;
		if (A(s) && A(s.fields)) {
			let t = gi(s.fields);
			li(e).forEach((e, n) => {
				if (!A(e)) return;
				let i = typeof e.name == "string" && e.name ? e.name : String(n);
				Di(t, e, `${o}[${i}]`, r);
			});
			continue;
		}
		if (!A(a.entity)) continue;
		let c = Ei(a);
		for (let t of li(e)) typeof t == "string" && (pi(t) ? c && !c.includes(t.slice(0, t.indexOf("."))) && r.push(`${o}: ${t} is a ${t.slice(0, t.indexOf("."))}, not a ${c.join(" or ")}`) : r.push(`${o}: ${t} is not an entity id`));
	}
}
function Oi(e) {
	if (!A(e)) return ["The card's config should be a group of keys"];
	let t = [], n = e.preset;
	n != null && !(typeof n == "string" && Object.prototype.hasOwnProperty.call(Qt, n)) && t.push(`preset ${JSON.stringify(n)} is not one of ${Object.keys(Qt).join(", ")}`);
	let r = e.discover;
	r != null && typeof r != "boolean" && t.push("discover should be true or false");
	let i = e.merge;
	i != null && typeof i != "boolean" && t.push("merge should be true or false");
	let a = rt(() => Gt(e, Object.keys(Yt), Object.keys(Xt)));
	return t.push(...a.map((e) => e.replace(/ \(ignored\)$/, "").replace(/: its hours are ignored$/, ""))), Di(ai, yi(e), "", t), t.map((e) => e.replace(/^unknown key/, "Unknown key"));
}
function ki(e) {
	let t = Oi(e);
	if (t.length) throw Error(t.slice(0, 5).join(". ") + (t.length > 5 ? `. And ${t.length - 5} more.` : ""));
}
function Ai() {
	return {
		schema: ai,
		assertConfig: ki,
		computeLabel: kr,
		computeHelper: Ar
	};
}
// src/model/house.ts
var ji = [
	"upstairs",
	"main",
	"basement"
];
function Mi(e, t, n) {
	let r = t.entities, i = /* @__PURE__ */ new Map(), a = (r, a) => {
		let o = r.entity.startsWith("cover.") ? { dialog: !0 } : {}, s = Gn(e, r.entity, n, t.silent_hours);
		if (s !== null) {
			i.set(r.entity, {
				kind: a,
				entity: r.entity,
				name: r.name,
				active: !1,
				quiet: !1,
				known: !1,
				age: "",
				state: "no report",
				silent: s,
				...o
			});
			return;
		}
		let c = R(e, r.entity), l = Cn(c), u = l && c ? Hn(c.last_changed, n) : "", d = c?.state === "opening" || c?.state === "closing" ? c.state : "";
		i.set(r.entity, {
			kind: a,
			entity: r.entity,
			name: r.name,
			active: l,
			quiet: !1,
			known: !!c,
			age: u,
			state: c ? d || (l ? `open for ${u}` : "closed") : "no data",
			...o
		});
	};
	r.doors.forEach((e) => a(e, "door")), r.windows.forEach((e) => a(e, "window"));
	for (let t of r.locks) {
		let n = R(e, t.entity);
		i.set(t.entity, {
			kind: "lock",
			entity: t.entity,
			name: `${t.name} lock`,
			active: !!n && n.state !== "locked",
			quiet: !1,
			known: !!n,
			age: "",
			state: n ? n.state : "no data"
		});
	}
	let o = new Set(r.night_lights.filter((t) => Fi(e, t, n, r.sun) === !0).map((e) => e.entity));
	for (let t of r.lights) {
		let n = R(e, t.entity), r = n?.state === "on";
		i.set(t.entity, {
			kind: "light",
			entity: t.entity,
			name: `${t.name} light`,
			active: r,
			quiet: r && o.has(t.entity),
			known: !!n,
			age: "",
			state: n ? r ? "on" : "off" : "no data"
		});
	}
	return i;
}
function Ni(e, t, n) {
	let r = Mi(e, t, n), i = /* @__PURE__ */ new Set(), a = [];
	for (let e of t.places) {
		let t = e.things.map((e) => r.get(e)).filter((e) => !!e && !i.has(e.entity));
		t.forEach((e) => i.add(e.entity)), a.push({
			name: e.name,
			floor: e.floor,
			row: e.row,
			col: e.col,
			cells: t
		});
	}
	let o = [...r.values()].filter((e) => !i.has(e.entity));
	if (o.length) {
		let e = Math.max(-1, ...a.filter((e) => e.floor === "main").map((e) => e.row)) + 1;
		a.push({
			name: "Elsewhere",
			floor: "main",
			row: e,
			col: 1,
			cells: o
		});
	}
	let s = [];
	for (let e of ji) {
		let t = a.filter((t) => t.floor === e).map(({ floor: e, ...t }) => t);
		t.length && (t.sort((e, t) => e.row - t.row || e.col - t.col), s.push({
			floor: e,
			rows: Math.max(...t.map((e) => e.row)) + 1,
			spots: t
		}));
	}
	return { floors: s };
}
var Pi = (e) => e.floors.flatMap((e) => e.spots.flatMap((e) => e.cells));
function Fi(e, t, n, r = "sun.sun") {
	let i = R(e, r);
	if (!i) return null;
	if (i.state === "below_horizon") return !0;
	let a = n.getTime(), o = Date.parse(String(i.attributes.next_setting ?? "")), s = Date.parse(String(i.attributes.next_rising ?? ""));
	return !!(Number.isFinite(o) && o - a <= t.before_sunset * 36e5 || Number.isFinite(s) && s - a >= (24 - t.after_sunrise) * 36e5);
}
// src/model/peak.ts
var Ii = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], Li = /* @__PURE__ */ new Set([
	"good",
	"fair",
	"poor"
]);
function Ri(e, t) {
	let n = t.entities.plan, r = n ? e.states[n] : void 0;
	if (!r || r.state === "unavailable") return null;
	let i = t.energy.peak, a = e.entities, o = a?.[n]?.device_id, s = o && a ? Object.keys(a).filter((e) => e !== n && e.startsWith("sensor.") && a[e]?.device_id === o) : [], c = (e) => s.find((t) => (a?.[t]?.name ?? "").toLowerCase() === e), l = (t, n) => {
		let r = e.states[t]?.attributes;
		return !!r && n.every((e) => e in r);
	}, u = i.health || c("health") || s.find((e) => l(e, ["last_7_days", "days_graded"])) || "", d = i.forecast || c("peak end forecast") || s.find((e) => l(e, [
		"peak_window",
		"covered",
		"for_date"
	])) || "", f = i.summary || c("plan summary") || s.find((e) => e.endsWith("_plan_summary")) || "";
	return !e.states[u] && !e.states[d] ? null : {
		plan: n,
		health: u,
		forecast: d,
		summary: f
	};
}
function zi(e) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
function Bi(e) {
	let t = typeof e == "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.trim()) : null;
	return t ? new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3])) : null;
}
function Vi(e, t) {
	let n = e ? /(\d{1,2}):(\d{2})\s*$/.exec(e) : null;
	return n ? Sn(Number(n[1]) % 24, Number(n[2]), t) : null;
}
var Hi = (e) => typeof e == "number" && Number.isFinite(e) ? e : null, Ui = (e) => `${Math.round(e)}%`;
function Wi(e) {
	if (!e || e.state === "" || e.state === "unknown" || e.state === "unavailable") return null;
	let t = Number(e.state);
	return Number.isFinite(t) ? t : null;
}
function Gi(e) {
	let t = /^(.+?[.!?])(\s|$)/.exec(e.trim());
	return (t ? t[1] : e).trim();
}
function Ki(e, t, n, r = !1, i = "USD") {
	let a = Ri(e, t);
	if (!a) return null;
	let o = e.states[a.plan], s = e.states[a.health], c = e.states[a.forecast], l = e.states[a.summary], u = (e) => Rn(e, i), d = (Array.isArray(s?.attributes.last_7_days) ? s.attributes.last_7_days : []).filter((e) => !!e && typeof e == "object"), f = d.map((e) => typeof e.grade == "string" && Li.has(e.grade) ? e.grade : null), p = d.map((e) => {
		let t = Bi(e.date), r = Hi(e.grid_peak_kwh), i = Hi(e.cost_usd), a = Hi(e.gauge_peak_end), o = Hi(e.grid_midpeak_kwh), s = Array.isArray(e.reasons) ? e.reasons.filter((e) => typeof e == "string" && !!e.trim()) : [];
		return {
			day: t && zi(t) === zi(n) ? "Today" : t ? `${Ii[t.getDay()]} ${t.getDate()}` : "-",
			grade: typeof e.grade == "string" ? e.grade : "-",
			peak: r === null ? "-" : `${V(r)} kWh`,
			cost: i === null ? "-" : u(i),
			ended: a === null ? "-" : Ui(a),
			at: t ? t.getTime() : null,
			end: a,
			pred: Hi(e.pred_gauge_peak_end),
			g: typeof e.grade == "string" && Li.has(e.grade) ? e.grade : null,
			bought: o === null && r === null ? "-" : `${V((o ?? 0) + (r ?? 0))} kWh`,
			reasons: s
		};
	}), m = zi(n), h = d[d.length - 1], g = c?.attributes ?? {}, _ = Vi(B(c, "peak_window"), r), v = Bi(g.for_date), y = v ? zi(v) === m : g.for === "today", b = y ? "" : v ? `${Ii[v.getDay()]} ` : g.for === "tomorrow" ? "tomorrow " : "", x = Wi(c), S = o.attributes.price_period === "peak" || o.attributes.phase === "peak", C, w;
	if (h && h.date === m) {
		let e = Hi(h.cost_usd);
		if (h.peak_covered === !1) {
			let t = Hi(h.grid_peak_kwh);
			C = t === null ? "-" : `${V(t)} kWh`, w = e === null ? "bought at peak" : `bought at peak, ${u(e)}`;
		} else C = e === null ? "-" : u(e), w = h.peak_covered === !0 ? "at peak prices, covered" : "at peak prices";
	} else if (x === null) {
		C = "-";
		let e = B(c, "why_none");
		w = e ? Gi(e) : "no forecast";
	} else if (g.covered === !1) {
		C = "Short";
		let e = z(c, "floor"), t = `${b}${_ ?? "peak end"}`;
		w = e === null ? `battery reaches its floor before ${t}` : `battery reaches ${Ui(e)} before ${t}`;
	} else C = Ui(x), w = y ? `expected at ${_ ?? "peak end"}${S ? ", on battery" : ""}` : `expected ${b}${_ ?? "at peak end"}`;
	let T = Array.isArray(s?.attributes.review_reasons) ? s.attributes.review_reasons.filter((e) => typeof e == "string" && !!e.trim()) : [], E = s?.state === "review";
	E && T.length && (w = T[0]);
	let ee = !!h && h.date === m, te = /(\d{1,2}):(\d{2})\s*$/.exec(B(c, "peak_window") ?? ""), ne = te ? (Number(te[1]) % 24 || 24) + Number(te[2]) / 60 : null, re = p.length ? `. Last ${p.length} graded days: ${p.map((e, t) => `${e.day} ${f[t] ?? "not graded"}`).join(", ")}` : "", ie = l && l.state !== "unknown" && l.state !== "unavailable" ? l.state : "";
	return {
		pill: {
			big: C,
			note: w,
			attn: E,
			marks: f,
			summary: ie,
			rows: p,
			fc: !ee && y && x !== null ? x : null,
			graded: ee,
			endHour: ne,
			words: `Peak: ${C} ${w}${re}`
		},
		battery: qi(o, c, x, y, _, r)
	};
}
function qi(e, t, n, r, i, a) {
	if (e.attributes.planner_in_control !== "learned") return null;
	if (e.attributes.battery_data_stale === !0) return "battery readings frozen";
	let o = e.state;
	if (o === "charge") {
		let n = z(e, "target_gauge") ?? (t?.attributes.assumes_charge === !0 ? z(t, "from_gauge") : null);
		return n === null ? "charging" : `charging to ${Ui(n)}`;
	}
	if (o === "hold") {
		let n = z(t, "from_hour") ?? Ji(B(e, "price_windows"));
		return n === null ? "holding" : `holding until ${Sn(Math.floor(n) % 24, Math.round(n % 1 * 60), a)}`;
	}
	return o === "discharge" ? n !== null && r && i ? `on battery, ${Ui(n)} at ${i}` : "on battery" : null;
}
function Ji(e) {
	let t = [...(e ?? "").matchAll(/(\d{1,2})(?::(\d{2}))?\s*-\s*\d{1,2}/g)].map((e) => Number(e[1]) + Number(e[2] ?? 0) / 60);
	return t.length ? Math.min(...t) : null;
}
// src/model/energy.ts
var Yi = "No data", Xi = 36e5, Zi = 864e5;
function Qi(e) {
	return e === null ? Yi : Math.abs(e) >= 995 ? `${(e / 1e3).toFixed(1)} kW` : `${Math.round(e / 10) * 10} W`;
}
function $i(e, t = "USD") {
	return e === null ? Yi : Rn(e, t);
}
var ea = (e) => e ? "00:00" : "Midnight", ta = (e) => e ? "12:00" : "Noon", na = (e) => e === null ? Yi : `${V(e)} kWh`, ra = (e) => Math.round(e * 100) / 100;
function ia(e, t = !1) {
	if (e >= 24) return t ? "00:00" : "midnight";
	let n = Math.floor(e), r = Math.round((e - n) * 60);
	return r === 60 && (n += 1, r = 0), Sn(n % 24, r, t);
}
function aa(e, t) {
	let n = t.entities, r = t.energy, i = n.solar_in ? An(e, n.solar_in) : null, a = null;
	if (r.grid) a = An(e, r.grid);
	else if (r.grid_import || r.grid_export) {
		let t = r.grid_import ? An(e, r.grid_import) : 0, n = r.grid_export ? An(e, r.grid_export) : 0;
		a = t === null || n === null ? null : Math.max(0, t) - Math.max(0, n);
	}
	let o = r.battery_power ? An(e, r.battery_power) : null, s = a !== null && (!n.solar_in || i !== null) && (r.battery_power ? o !== null : !r.battery), c = r.home ? An(e, r.home) : s ? Math.max(0, a + (i ?? 0) + (o ?? 0)) : null, l = Math.max(0, -(o ?? 0)), u = Math.min(Math.max(0, i ?? 0), l);
	return {
		solar: i,
		net: a,
		battery: o,
		home: c,
		solarToBattery: u,
		gridToBattery: Math.max(0, l - u)
	};
}
function oa(e) {
	let t = e.energy;
	if (t.grid) {
		let e = t.grid;
		return {
			ids: [e],
			imp: (t) => t[e] === void 0 ? null : Math.max(0, t[e]),
			out: (t) => t[e] === void 0 ? null : Math.max(0, -t[e])
		};
	}
	let n = t.grid_import, r = t.grid_export;
	return {
		ids: [n, r].filter(Boolean),
		imp: (e) => n && e[n] !== void 0 ? Math.max(0, e[n]) : null,
		out: (e) => r && e[r] !== void 0 ? Math.max(0, e[r]) : null
	};
}
function sa(e, t, n) {
	let r = oa(t), i = Ma(ba(e, r.ids, r.out), n);
	return i !== null && i >= .05 ? i : null;
}
function ca(e) {
	let t = e.entities;
	if (e.energy.topology === "grid_tied") {
		let t = oa(e);
		return {
			key: `today:grid:${t.ids.join(",")}`,
			ids: t.ids,
			calc: t.imp,
			entity: t.ids[0] ?? ""
		};
	}
	return {
		key: `today:${t.mains}`,
		ids: [
			t.mains,
			t.grid_in,
			t.inverter_out
		],
		calc: (e) => e[t.mains] ?? null,
		entity: t.mains
	};
}
function la(e, t, n) {
	return Ma(ba(e, t.ids, t.calc), n);
}
function ua(e, t) {
	let n = t.entities, r = xn(e, n.gauge);
	if (r === null) return null;
	let i = n.ac500_pack.capacity, a = r / 100 * i, o = r * i, s = i;
	for (let t of n.packs) {
		let n = xn(e, t.entity), r = jn(e, t.energy, "Wh");
		if (n === null || r === null) return null;
		a += r, o += n * t.capacity, s += t.capacity;
	}
	return s <= 0 ? null : {
		kwh: a,
		pct: o / s
	};
}
function da(e, t, n = !1) {
	let r = e.energy.tariff;
	if (!r) return [];
	let i = (e) => {
		if (e >= 24) return X(t, -1);
		let n = new Date(t), r = Math.floor(e);
		return n.setHours(r, Math.round((e - r) * 60), 0, 0), n.getTime();
	};
	return $n(r, t, n).map((e) => ({
		from: i(e.from),
		to: i(e.to),
		rate: e.band.rate,
		level: e.level
	}));
}
function fa(e, t, n, r, i, a = "USD", o = !1) {
	let s = e.entities, c = e.energy.tariff, l = (e) => $i(e, a), u = c ? $n(c, t, !!r) : [], d = [
		0,
		0,
		0
	];
	for (let e of u) d[e.level] += e.to - e.from;
	let f = c?.daily_charge ?? 0, p = !!c?.daily_charge_in_bands, m = (e, t) => c ? c.bands.find((t) => Xn(c, t.rate) === e)?.name ?? t : t, h = [
		"off_peak",
		"mid_peak",
		"peak"
	], g = [
		"Off-peak",
		"Mid-peak",
		"Peak"
	], _ = i ? i.getHours() + i.getMinutes() / 60 : 24, v = zn(a), y = h.map((e, t) => {
		let r = n[t] ?? {
			c: null,
			used: null
		}, a = r.c === null ? null : p ? Math.max(0, ra(r.c - f * d[t] / 24)) : r.c, o = u.filter((e) => e.level === t), c = r.c !== null && (!s.cost[e].used || r.used !== null), l = !!i && c && !r.used && !a && !!o.length && o[0].from > _;
		return {
			key: e,
			i: t,
			name: m(t, g[t]),
			c: r.c,
			own: a,
			used: r.used,
			mine: o,
			yet: l
		};
	}).filter((e) => !!(s.cost[e.key].cost || s.cost[e.key].used)), b = y.every((e) => e.c !== null) && p && y.length ? Math.max(0, ra(y.reduce((e, t) => e + t.c - t.own, 0))) : ra(f);
	return {
		lines: [
			...y.map((e, t) => e.yet ? {
				key: e.key,
				name: e.name,
				q: e.mine.map((e) => `${ia(e.from, o)} to ${ia(e.to, o)}`).join(", "),
				value: `${v.text(e.mine[0].band.rate)}${v.unit.split("/")[0]}`,
				sw: t,
				yet: !0
			} : {
				key: e.key,
				name: e.name,
				q: na(e.used),
				value: l(e.own),
				sw: t
			}),
			...f > 0 && y.length ? [{
				key: "charge",
				name: "Daily charge",
				value: l(b),
				sw: y.length
			}] : [],
			...r ? [{
				key: "holiday",
				name: r,
				value: `${c ? Jn(c).name : "Off-peak"} all day`
			}] : []
		],
		split: [...y.map((e) => e.own ?? 0), ...f > 0 ? [b] : []],
		bands: y
	};
}
function pa(e, t, n, r, i = !1) {
	let a = [];
	for (let o = 1; o >= -1; o--) {
		let s = new Date(X(t, o) + Xi);
		for (let t of da(e, s, o === 0 && i)) {
			let e = Math.max(n, t.from), i = Math.min(r, t.to);
			if (i <= e) continue;
			let o = a[a.length - 1];
			o && o.rate === t.rate && o.to === e ? o.to = i : a.push({
				...t,
				from: e,
				to: i
			});
		}
	}
	return a;
}
function ma(e) {
	let t = new Date(e);
	return t.getHours() + t.getMinutes() / 60;
}
function ha(e, t) {
	let n = new Date(t), r = e.energy.tariff;
	return da(e, n).find((e) => t >= e.from && t < e.to)?.rate ?? (r ? Jn(r).rate : 0);
}
function ga(e, t = !1) {
	let n = e.getTime(), r = n - Zi, i = Z(e), a = i + 12 * Xi <= n ? i + 12 * Xi : i - 12 * Xi, o = [];
	for (let [e, n] of [[i, ea(t)], [a, ta(t)]]) {
		let t = (e - r) / Zi;
		t > .08 && t < .88 && o.push([t, n]);
	}
	return o.sort((e, t) => e[0] - t[0]), o.push([1, "Now"]), o;
}
function _a(e, t, n, r, i, a = null, o = {}) {
	let s = t.entities, c = t.energy, l = c.topology === "grid_tied", u = n.getTime(), d = Vn(e), f = Fn(e), p = (e) => $i(e, f), m = (e) => Sn(e, 0, d), h = An(e, s.solar_in), g = xn(e, s.gauge), _ = h ?? 0, v = c.battery && (!!s.gauge && g === null || R(e, s.plan)?.attributes.battery_data_stale === !0), y = [];
	for (let t of s.circuits) {
		let n = An(e, t.entity);
		n !== null && y.push({
			name: t.name,
			w: Math.max(0, n),
			entity: t.entity
		});
	}
	let b = y.filter((e) => e.w >= 20).sort((e, t) => t.w - e.w).slice(0, 4), x = b.reduce((e, t) => e + t.w, 0), S, C, w, T = !1;
	if (l) {
		let n = aa(e, t);
		S = n.net === null ? null : Math.abs(n.net), T = n.net !== null && n.net < -50, C = n.home === null ? null : Math.max(n.home, x);
		let r = v ? null : n.battery, i = r === null ? 0 : n.solarToBattery;
		w = {
			solarBattery: r !== null && h !== null && i > 30,
			gridBattery: !1,
			gridHouse: n.net !== null && Math.abs(n.net) > 50,
			batteryHouse: r !== null && Math.max(0, r) + n.gridToBattery > 50,
			solarHouse: h !== null && Math.max(0, _) - i > 30
		};
	} else {
		let t = An(e, s.grid_in), n = An(e, s.inverter_out), r = An(e, s.mains), i = r === null || t === null ? null : Math.max(0, r - t);
		S = r ?? t, C = n === null ? null : Math.max(n + (i ?? 0), x);
		let a = t === null || n === null ? null : Math.min(t, n), o = t === null || n === null ? null : Math.max(0, t - n);
		w = {
			solarBattery: !v && h !== null && _ > 30,
			gridBattery: !v && (o ?? 0) > 50,
			gridHouse: a !== null && C !== null && a + (i ?? 0) > 50 && C > 0,
			batteryHouse: !v && a !== null && n !== null && n > (t ?? 0) + 50,
			...c.battery ? {} : { solarHouse: h !== null && _ > 30 }
		};
	}
	let E = v ? null : ua(e, t), ee = v ? null : jn(e, s.usable), te = E?.kwh ?? ee, ne = !s.usable && !s.packs.length && !(s.ac500_pack.capacity > 0), re = te === null ? ne && !v && g !== null ? `${Math.round(g)} %` : Yi : `${V(te)} kWh`, ie = Ki(e, t, n, d, f), ae = [
		...s.solar_in ? [{
			key: "solar",
			label: "Solar",
			value: Qi(h)
		}] : [],
		{
			key: "grid",
			label: T ? "To grid" : "Grid",
			value: Qi(S)
		},
		...c.battery ? [{
			key: "battery",
			label: "Battery",
			value: re,
			...ie?.battery ? { note: ie.battery } : {}
		}] : [],
		{
			key: "house",
			label: "House",
			value: Qi(C)
		}
	], oe = c.forecast === "energy" ? o.forecast ?? null : null, se = c.forecast === "energy" ? oe?.left ?? null : jn(e, s.solar_left), ce = c.forecast === "energy" ? oe?.today ?? null : jn(e, s.solar_forecast), le = s.grid_today ? c.today.grid === "cumulative" ? o.grid ?? null : jn(e, s.grid_today) : o.grid ?? null, ue = s.cost_today ? c.today.cost === "cumulative" ? o.cost ?? null : xn(e, s.cost_today) : null, de = se === null ? "solar today" : se >= .05 ? `solar, ${V(se)} still to come` : "solar, done for today", fe = (e, t, n, r, i) => t === null ? {
		key: e,
		big: Yi,
		unit: "",
		note: i,
		known: !1
	} : {
		key: e,
		big: n,
		unit: r,
		note: i,
		known: !0
	}, pe = oa(t), me = !!s.grid_today || (l ? pe.ids.length > 0 : !!(s.mains || s.grid_in)), he = [
		...s.cost_today ? [fe("cost", ue, p(ue), "", "spent today")] : [],
		...me ? [fe("grid", le, le === null ? "" : V(le), "kWh", "from the grid")] : [],
		...s.solar_in || c.today.solar_meter ? [fe("solar", i, i === null ? "" : V(i), "kWh", de)] : []
	], ge = Z(n), _e = u - Zi, ve = ga(n, d), D = (e, t) => ({
		key: `24h:${e}`,
		ids: [e],
		from: _e,
		t0: _e,
		t1: u,
		unit: t,
		ticks: ve,
		entity: e
	}), O = c.tariff, ye = rr(e, O), k = fa(t, n, [
		"off_peak",
		"mid_peak",
		"peak"
	].map((t) => ({
		c: xn(e, s.cost[t].cost),
		used: jn(e, s.cost[t].used)
	})), ye, n, f, d), be = k.bands, xe = k.lines, Se = O ? pa(t, n, u - Zi, u, !!ye) : [], Ce = Se.slice(1).map((e) => [(e.from - _e) / Zi, ia(ma(e.from), d)]), we = Ce.length && Ce.length <= 4 ? [...Ce.filter(([e]) => e > .06 && e < .88), [1, "Now"]] : ve, Te = ca(t), Ee = {
		key: `24h:${Te.key}`,
		ids: Te.ids,
		from: _e,
		t0: _e,
		t1: u,
		unit: "W",
		ticks: we,
		calc: Te.calc,
		...O ? {
			strip: Se,
			price: !0
		} : {},
		entity: Te.entity
	}, De = R(e, s.sun), Oe = (e, t) => {
		let n = De?.attributes[e], r = typeof n == "string" ? new Date(Date.parse(n)) : null;
		return r && Number.isFinite(r.getTime()) ? r.getHours() + r.getMinutes() / 60 : t;
	}, ke = Math.min(6, Math.floor(Oe("next_rising", 6))), Ae = Math.max(18, Math.ceil(Oe("next_setting", 18))), je = (e) => ge + e * Xi, Me = ce === null ? "forecast" : `forecast ${V(ce)} kWh`, Ne = {
		key: `today:${s.solar_in}+fc`,
		ids: c.forecast === "sensors" ? [s.solar_in, s.solar_forecast_now] : [s.solar_in],
		from: ge,
		t0: je(ke),
		t1: je(Ae),
		unit: "W",
		ticks: [
			[0, m(ke)],
			[(12 - ke) / (Ae - ke), ta(d)],
			[1, m(Ae % 24)]
		],
		calc: (e) => e[s.solar_in] ?? null,
		...c.forecast === "sensors" ? { faint: {
			id: s.solar_forecast_now,
			label: Me
		} } : c.forecast === "energy" ? { faint: {
			id: "",
			label: Me,
			pts: oe?.line ?? []
		} } : {},
		entity: s.solar_in
	}, Pe = [s.gauge, ...s.packs.map((e) => e.entity)], Fe = [s.ac500_pack.capacity, ...s.packs.map((e) => e.capacity)], Ie = {
		key: "24h:packs",
		ids: Pe,
		from: _e,
		t0: _e,
		t1: u,
		unit: "%",
		ticks: ve,
		calc: (e) => {
			let t = 0, n = 0, r = 0;
			for (let i = 0; i < Pe.length; i++) {
				let a = e[Pe[i]];
				if (a === void 0) return null;
				t += a * Fe[i], n += Fe[i], r += a;
			}
			return n > 0 ? t / n : r / Pe.length;
		},
		entity: s.gauge
	}, Le = (e) => e === null ? Yi : `${Math.round(e)}%`, Re = v ? null : g, ze = [...s.gauge ? [{
		key: "ac500",
		name: s.ac500_pack.name,
		bar: (Re ?? 0) / 100,
		q: Re === null || !(s.ac500_pack.capacity > 0) ? "" : `${V(Re / 100 * s.ac500_pack.capacity)} kWh`,
		value: Le(Re)
	}] : [], ...s.packs.map((t) => {
		let n = xn(e, t.entity), r = jn(e, t.energy, "Wh"), i = xn(e, t.cycles), a = Pn(e, t.temperature), o = [i === null ? "" : `${Math.round(i)} cycles`, a === null ? "" : `${Math.round(a)}\u00b0`].filter(Boolean).join(" · ");
		return {
			key: t.entity,
			name: t.name,
			bar: (n ?? 0) / 100,
			q: r === null ? "" : `${V(r)} kWh`,
			value: Le(n),
			plot: D(t.entity, "%"),
			note: o
		};
	})], Be = b.map((e) => ({
		name: e.name,
		w: e.w,
		plot: D(e.entity, "W")
	}));
	if (C !== null && C - x >= 5) {
		let e = l ? [...va(t), ...b.map((e) => e.entity)] : [
			s.inverter_out,
			s.mains,
			s.grid_in,
			...b.map((e) => e.entity)
		], n = ya(t);
		Be.push({
			name: "Everything else",
			w: C - x,
			plot: {
				key: `24h:else:${b.map((e) => e.entity).join(",")}`,
				ids: e,
				from: _e,
				t0: _e,
				t1: u,
				unit: "W",
				ticks: ve,
				calc: l ? (e) => {
					let t = n(e);
					return t === null ? null : Math.max(0, t - b.reduce((t, n) => t + Math.max(0, e[n.entity] ?? 0), 0));
				} : (e) => {
					let t = e[s.inverter_out];
					if (t === void 0) return null;
					let n = e[s.mains], r = e[s.grid_in], i = n === void 0 || r === void 0 ? 0 : Math.max(0, n - r), a = b.reduce((t, n) => t + Math.max(0, e[n.entity] ?? 0), 0);
					return Math.max(0, t + i - a);
				},
				entity: l ? c.home || pe.ids[0] || "" : s.inverter_out
			}
		});
	}
	Be.sort((e, t) => t.w - e.w);
	let Ve = Be.map((e, t) => ({
		key: e.name,
		name: e.name,
		value: Qi(e.w),
		sw: t,
		plot: e.plot
	})), He = l ? va(t) : [
		s.inverter_out,
		s.mains,
		s.grid_in
	].filter(Boolean), Ue = l ? ya(t) : null, We = He.length && (l || s.inverter_out) ? {
		key: `24h:house:${b.map((e) => e.entity).join(",")}`,
		ids: [...He, ...b.map((e) => e.entity)],
		from: _e,
		t0: _e,
		t1: u,
		unit: "W",
		ticks: ve,
		calc: (e) => {
			let t;
			if (Ue) t = Ue(e);
			else {
				let n = e[s.inverter_out], r = e[s.mains], i = e[s.grid_in];
				t = n === void 0 ? null : n + (r === void 0 || i === void 0 ? 0 : Math.max(0, r - i));
			}
			return t === null ? null : Math.max(t, b.reduce((t, n) => t + Math.max(0, e[n.entity] ?? 0), 0));
		},
		entity: l ? c.home || pe.ids[0] || "" : s.inverter_out
	} : null, Ge = {
		cost: {
			...be.length ? { split: k.split } : {},
			lines: xe,
			week: "cost"
		},
		grid: l ? {
			plot: Ee,
			lines: [],
			gridOut: !0
		} : {
			plot: Ee,
			lines: [],
			gridTo: !0
		},
		solar: {
			...s.solar_in ? { plot: Ne } : {},
			lines: [],
			week: "solar"
		},
		battery: {
			plot: Ie,
			lines: ze
		},
		house: {
			...We ? { plot: We } : {},
			split: Be.map((e) => e.w),
			splitOpens: !0,
			lines: Ve,
			group: !0
		}
	}, Ke = (e, t) => ({
		title: e,
		now: t,
		rows: []
	});
	return {
		pills: ae,
		flows: w,
		figures: he,
		details: Ge,
		week: a ? Da(a, n, ue, f) : [],
		first: r.tone === "trouble" && v ? "battery" : null,
		sparks: {
			...s.solar_in ? { solar: D(s.solar_in, "W") } : {},
			...s.gauge ? { battery: Ie } : {},
			...We ? { house: We } : {},
			...Te.entity ? { grid: {
				key: `24h:${Te.key}`,
				ids: Te.ids,
				from: _e,
				t0: _e,
				t1: u,
				unit: "W",
				ticks: ve,
				calc: Te.calc,
				entity: Te.entity
			} } : {}
		},
		panels: {
			solar: Ke("Solar", Qi(h)),
			grid: Ke(T ? "To grid" : "Grid", Qi(S)),
			battery: Ke("Battery", re),
			house: Ke("House, using now", Qi(C)),
			cost: Ke("Spent today", p(ue))
		},
		...ie ? { peak: ie.pill } : {}
	};
}
function va(e) {
	let t = e.energy;
	return t.home ? [t.home] : [
		...oa(e).ids,
		e.entities.solar_in,
		t.battery_power
	].filter(Boolean);
}
function ya(e) {
	let t = e.energy, n = e.entities.solar_in;
	if (t.home) return (e) => e[t.home] ?? null;
	let r = (e) => {
		if (t.grid) return e[t.grid];
		if (!t.grid_import && !t.grid_export) return;
		let n = t.grid_import ? e[t.grid_import] : 0, r = t.grid_export ? e[t.grid_export] : 0;
		return n === void 0 || r === void 0 ? void 0 : Math.max(0, n) - Math.max(0, r);
	};
	return (e) => {
		let i = r(e);
		return i === void 0 || n && e[n] === void 0 || (t.battery_power ? e[t.battery_power] === void 0 : t.battery) ? null : Math.max(0, i + (n ? e[n] : 0) + (t.battery_power ? e[t.battery_power] : 0));
	};
}
function ba(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let n of t) for (let t of e[n] ?? []) (r.get(t.t) ?? r.set(t.t, {}).get(t.t))[n] = t.v;
	let i = [];
	for (let [e, a] of [...r.entries()].sort((e, t) => e[0] - t[0])) {
		let r = n ? n(a) : a[t[0]] ?? null;
		r !== null && Number.isFinite(r) && i.push({
			t: e,
			v: r
		});
	}
	return i;
}
function xa(e, t, n, r, i) {
	let a = (e) => (i) => {
		let a = i[t], o = i[n], s = i[r];
		if (a === void 0 || o === void 0 || s === void 0) return null;
		let c = Math.min(Math.max(0, a), Math.max(0, o - Math.max(0, s)));
		return e ? Math.max(0, a) - c : c;
	}, o = [
		t,
		n,
		r
	], s = Ma(ba(e, o, a(!1)), i), c = Ma(ba(e, o, a(!0)), i);
	return s === null || c === null ? null : {
		battery: s,
		house: c
	};
}
function Sa(e, t, n, r, i = 5, a = !1, o = !0, s = null) {
	let c = [];
	for (let n = i; n >= 1; n--) {
		let r = X(t, n), i = X(t, n - 1), o = e.find((e) => e.t >= r && e.t < i), s = o ? Math.max(0, a ? o.v : o.v * 24 / 1e3) : null;
		c.push({
			label: Ea[new Date(r).getDay()],
			cost: s,
			value: s === null ? "-" : V(s),
			today: !1,
			day: r
		});
	}
	if (c.push({
		label: "Today",
		cost: n,
		value: n === null ? "-" : V(n),
		today: !0,
		day: X(t, 0),
		...s !== null && s > 0 ? { more: s } : {}
	}), !o) return c;
	let l = X(t, -1);
	return c.push({
		label: Ea[new Date(l).getDay()],
		cost: r,
		value: r === null ? "-" : V(r),
		today: !1,
		ahead: !0
	}), c;
}
function Ca(e) {
	let t = /* @__PURE__ */ new Map();
	if (e && typeof e == "object") for (let n of Object.values(e)) {
		let e = n?.wh_hours;
		if (e && typeof e == "object") for (let [n, r] of Object.entries(e)) {
			let e = Date.parse(n);
			Number.isFinite(e) && typeof r == "number" && Number.isFinite(r) && t.set(e, (t.get(e) ?? 0) + r);
		}
	}
	return [...t.entries()].sort((e, t) => e[0] - t[0]).map(([e, t]) => ({
		t: e,
		v: t
	}));
}
function wa(e, t) {
	let n = Z(t), r = X(t, -1), i = X(t, -2), a = t.getTime(), o = e.map((t, n) => {
		let r = e[n + 1], i = e[n - 1], a = Math.min(Xi, r ? r.t - t.t : i ? t.t - i.t : Xi) || Xi;
		return {
			t: t.t,
			dur: a,
			wh: t.v
		};
	}), s = null, c = null, l = null;
	for (let e of o) if (e.t >= n && e.t < r) {
		s = (s ?? 0) + e.wh / 1e3;
		let t = e.t + e.dur;
		c = (c ?? 0) + (t > a ? e.wh / 1e3 * (t - Math.max(e.t, a)) / e.dur : 0);
	} else e.t >= r && e.t < i && (l = (l ?? 0) + e.wh / 1e3);
	let u = o.filter((e) => e.t + e.dur > n - Xi && e.t < r + Xi).map((e) => ({
		t: e.t + e.dur / 2,
		w: e.wh / (e.dur / Xi)
	})), d = [];
	if (u.length) {
		let e = 0;
		for (let t = n + Oa / 2; t < r; t += Oa) {
			for (; e + 1 < u.length && u[e + 1].t <= t;) e++;
			let n = u[e], r = u[e + 1];
			t < n.t || !r || d.push({
				t,
				v: n.w + (r.w - n.w) * (t - n.t) / (r.t - n.t)
			});
		}
	}
	return {
		today: s,
		left: c,
		tomorrow: l,
		line: d
	};
}
function Ta(e, t, n, r) {
	let i = 0, a = 0, o = 0;
	for (let s of e) {
		let e = s.t - Oa / 2;
		if (e < t || e + 3e5 > n) continue;
		let c = Math.max(0, s.v) * Oa / 36e5;
		i += c, a += Oa, r && (o += c / 1e3 * r(e));
	}
	return {
		kwh: i / 1e3,
		avg: a ? i / (a / 36e5) : null,
		cost: r && a ? o : null,
		covered: a
	};
}
var Ea = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
function X(e, t) {
	let n = new Date(e);
	return n.setHours(0, 0, 0, 0), n.setDate(n.getDate() - t), n.getTime();
}
function Da(e, t, n, r = "USD") {
	let i = [];
	for (let a = 6; a >= 0; a--) {
		let o = X(t, a), s = X(t, a - 1), c = a === 0 ? null : e.find((e) => e.t >= o && e.t < s), l = a === 0 ? n : c ? Math.max(0, c.v) : null;
		i.push({
			label: Ea[new Date(o).getDay()],
			cost: l,
			value: $i(l, r),
			today: a === 0,
			day: o
		});
	}
	return i;
}
var Oa = 3e5;
function ka(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = typeof n.start == "number" ? n.start : Date.parse(n.start);
		typeof n.state == "number" && Number.isFinite(n.state) && Number.isFinite(e) && t.push({
			t: e,
			v: n.state
		});
	}
	return t;
}
function Aa(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = typeof n.start == "number" ? n.start : Date.parse(n.start);
		typeof n.change == "number" && Number.isFinite(n.change) && Number.isFinite(e) && t.push({
			t: e,
			v: n.change
		});
	}
	return t;
}
function ja(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = (typeof n.start == "number" ? n.start : Date.parse(n.start)) + Oa / 2;
		typeof n.mean == "number" && Number.isFinite(n.mean) && Number.isFinite(e) && t.push({
			t: e,
			v: n.mean
		});
	}
	return t;
}
function Ma(e, t) {
	let n = e.filter((e) => e.t - Oa / 2 >= t);
	return n.length ? n.reduce((e, t) => e + Math.max(0, t.v) * (Oa / 36e5), 0) / 1e3 : null;
}
function Z(e) {
	let t = new Date(e);
	return t.setHours(0, 0, 0, 0), t.getTime();
}
// src/model/music.ts
var Na = /* @__PURE__ */ new Set(["TV", "Line-in"]), Pa = {
	PAUSE: 1,
	VOLUME_SET: 4,
	PREVIOUS: 16,
	NEXT: 32,
	PLAY_MEDIA: 512,
	STOP: 4096,
	PLAY: 16384,
	BROWSE: 131072,
	GROUPING: 524288
};
function Q(e, t, n) {
	let r = t.music?.provider ?? "auto";
	return r === "auto" ? e.entities?.[n]?.platform === "sonos" : r === "sonos";
}
function Fa(e, t, n) {
	return Q(e, t, n) ? "sonos" : e.entities?.[n]?.platform ?? "";
}
function Ia(e, t, n) {
	let r = e.states[t]?.attributes.supported_features;
	return typeof r == "number" && (r & n) !== 0;
}
function La(e, t, n) {
	return Q(e, t, n) || Ia(e, n, Pa.GROUPING);
}
function Ra(e, t, n, r) {
	return La(e, t, n) && La(e, t, r) && Fa(e, t, n) === Fa(e, t, r);
}
function za(e, t, n) {
	let r = t.entities.players, i = (e) => r.find((t) => t.entity === e)?.name ?? e, a = /* @__PURE__ */ new Map();
	for (let t of r) {
		let n = R(e, t.entity);
		if (!n || n.state !== "playing" && n.state !== "paused") continue;
		let r = Array.isArray(n.attributes.group_members) ? n.attributes.group_members : [t.entity], o = r[0] ?? t.entity, s = R(e, o) ?? n;
		a.has(o) || a.set(o, {
			lead: s,
			ids: r.length ? r : [t.entity],
			rooms: Wn(r.map(i)),
			playing: s.state === "playing"
		});
	}
	let o = [...a.values()], s = (e) => n.getTime() - Date.parse(e.last_changed) < t.paused_hours * 36e5;
	return {
		playing: o.filter((e) => e.playing).sort((e, t) => t.rooms.length - e.rooms.length),
		paused: o.filter((e) => !e.playing && s(e.lead)).sort((e, t) => Date.parse(t.lead.last_changed) - Date.parse(e.lead.last_changed))
	};
}
function Ba(e, t = !0) {
	let n = B(e, "media_channel");
	if (n) return n;
	if (!t) return null;
	let r = B(e, "media_playlist");
	return r && Ha(e).includes(r) ? r : null;
}
function Va(e, t = !0) {
	return Ba(e, t) ?? B(e, "media_title") ?? B(e, "media_playlist") ?? B(e, "source") ?? "Something";
}
function Ha(e) {
	return (Array.isArray(e?.attributes.source_list) ? e.attributes.source_list : []).filter((e) => typeof e == "string" && !Na.has(e));
}
function Ua(e, t) {
	return !e || e.state !== "playing" && e.state !== "paused" ? !1 : [
		"source",
		"media_channel",
		"media_playlist"
	].some((n) => B(e, n) === t);
}
function Wa(e, t, n) {
	for (let r of [
		n,
		t.play_room,
		...t.entities.players.map((e) => e.entity)
	]) {
		if (!Q(e, t, r)) continue;
		let n = Ha(R(e, r));
		if (n.length) return n;
	}
	return [];
}
function Ga(e, t) {
	let n = e[t]?.attributes.group_members;
	return Array.isArray(n) && n.length ? n : [t];
}
function Ka(e, t) {
	return e.entities.players.filter((e) => e.name === t).map((e) => e.entity);
}
function qa(e, t, n) {
	let r = Ka(t, n);
	return r.length > 0 && r.some((t) => !R(e, t) && !En(e, t));
}
function Ja(e, t) {
	let n = t.entities.players.find((e) => e.entity === t.play_room)?.name ?? "", r = n, i = r ? Ka(t, r) : [];
	return {
		name: r,
		target: r === n ? t.play_room : i.find((t) => R(e, t)) ?? i[0] ?? t.play_room,
		ids: i.length ? i : [t.play_room]
	};
}
var Ya = (e) => e?.state === "playing", Xa = (e) => e?.state === "paused" || e?.state === "idle";
function Za(e, t, n, r, i = () => !0) {
	let a = typeof r == "string" ? {
		name: r,
		id: null
	} : r, o = [], s = n.includes(t) ? n : [t, ...n], c = (e) => Ga(e, t).every((e) => s.includes(e));
	c(e.states) || o.push({
		service: "unjoin",
		data: { entity_id: t },
		done: c
	});
	let l = o.length ? [t] : Ga(e.states, t), u = s.filter((n) => n !== t && R(e, n) && !l.includes(n) && i(n));
	u.length && o.push(Qa(t, u));
	let d = e.states[t], f = Ya(d) ? ro(d) : null;
	return o.push({
		...a.id ? {
			service: "play_media",
			data: {
				entity_id: t,
				media_content_id: a.id,
				media_content_type: a.type ?? "favorite_item_id"
			}
		} : {
			service: "select_source",
			data: {
				entity_id: t,
				source: a.name
			}
		},
		done: (e) => Ya(e[t]) && (f === null || ro(e[t]) !== f)
	}), o;
}
function Qa(e, t) {
	return {
		service: "join",
		data: {
			entity_id: e,
			group_members: t
		},
		done: (n) => t.every((t) => Ga(n, e).includes(t))
	};
}
function $a(e) {
	return {
		service: "unjoin",
		data: { entity_id: e },
		done: (t) => e.every((n) => Ga(t, n).every((t) => e.includes(t)))
	};
}
function eo(e, t, n = null) {
	return t ? {
		service: "media_play",
		data: { entity_id: n ?? e },
		done: (t) => Ya(t[e])
	} : {
		service: "media_pause",
		data: { entity_id: e },
		done: (t) => Xa(t[e])
	};
}
function to(e, t) {
	let n = Math.max(0, Math.min(1, Math.round(t * 100) / 100));
	return {
		service: "volume_set",
		data: {
			entity_id: e,
			volume_level: n
		},
		done: (t) => e.every((e) => Math.abs((z(t[e], "volume_level") ?? -1) - n) < .005)
	};
}
function no(e, t) {
	return {
		service: "volume_mute",
		data: {
			entity_id: e,
			is_volume_muted: t
		},
		done: (n) => e.every((e) => n[e]?.attributes.is_volume_muted === !0 === t)
	};
}
function ro(e) {
	return e ? [
		"media_channel",
		"media_title",
		"media_artist",
		"media_content_id",
		"media_playlist",
		"source"
	].map((t) => String(e.attributes[t] ?? "")).join("|") : "";
}
// src/model/tiles.ts
var io = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
];
function ao(e, t, n = !1) {
	let r = t.energy.tariff, i = nr(r) ?? 7, a = ia(i, n);
	if (er(r, e) && e.getHours() + e.getMinutes() / 60 < i) return a;
	let o = new Date(e);
	for (let e = 0; e < 8; e++) if (o.setDate(o.getDate() + 1), er(r, o)) return `${io[o.getDay()]} ${a}`;
	return a;
}
function oo(e, t, n) {
	let r = t.energy.tariff;
	if (!r || Yn(r).length < 2) return {
		peak: !1,
		cheap: !1
	};
	let i = n.getHours() + n.getMinutes() / 60, a = $n(r, n, !!rr(e, r)).find((e) => i >= e.from && i < e.to);
	return {
		peak: !!a && a.level === 2,
		cheap: !!a && a.level === 0
	};
}
var so = {
	charge: "Was charging from the grid.",
	discharge: "Was running the house.",
	hold: "Was holding its charge."
};
function co(e, t, n) {
	let r = t.entities, i = t.energy, a = R(e, r.plan), o = bn(e, r.gauge), s = xn(e, r.gauge), c = r.gauge || r.packs.length ? { meter: ua(e, t)?.pct ?? s } : {}, l = {
		key: "energy",
		name: "Energy",
		entity: r.plan || r.gauge || i.grid || i.grid_import || r.mains || r.grid_in || i.home || r.solar_in,
		...c
	}, u = Vn(e), d = tr(i.tariff), f = d ? `the ${ia(d.from, u)} peak` : "the peak", p = a?.attributes.battery_data_stale === !0;
	if (i.battery && (r.gauge && s === null && !En(e, r.gauge) || p)) {
		let e = o ? Hn(o.last_changed, n) : null, t = s ?? fo(o);
		return {
			...l,
			tone: "trouble",
			head: e ? `Battery silent for ${e}` : "Battery not answering",
			sub: so[a?.state ?? ""] ?? "",
			meter: t
		};
	}
	let m = a?.state ?? "", h = B(a, "phase") ?? "", g = z(a, "shortfall_kwh"), _, v, y, b, x;
	if (i.topology === "grid_tied") {
		let n = aa(e, t);
		_ = Math.max(0, n.net ?? 0), v = n.home ?? 0, y = n.solar ?? 0, b = n.gridToBattery > 150, x = n.net !== null || n.solar !== null;
	} else {
		let t = An(e, r.grid_in);
		_ = t ?? 0, v = An(e, r.inverter_out) ?? 0, y = An(e, r.solar_in) ?? 0, b = _ > v + 150, x = t !== null || An(e, r.solar_in) !== null;
	}
	if (g !== null && g > .05 && (h === "mid-peak" || h === "top-up")) {
		let e = V(g);
		if (m === "charge") return {
			...l,
			tone: "trouble",
			head: "Charging from the grid",
			sub: `${e} kWh short for ${f}, charging to cover it.`
		};
		let t = z(a, "lead_hours"), n = "";
		if (t !== null && d) {
			let e = d.from - t, r = Math.floor(e), i = Math.round((e - r) * 60 / 15) * 15;
			n = ` A top-up starts around ${Sn(i === 60 ? r + 1 : r, i === 60 ? 0 : i, u)}.`;
		}
		return {
			...l,
			tone: "trouble",
			head: "On battery",
			sub: `${e} kWh short for ${f}.${n}`
		};
	}
	let S = r.plan ? null : oo(e, t, n), C = S ? S.cheap : h === "night" || h === "off-peak" || !!i.tariff && !er(i.tariff, n), w = S ? S.peak : h === "peak", T, E;
	return _ > 50 ? (T = "grid", E = b ? "Charging from the grid" : C ? "On the grid, off-peak" : "On the grid") : y > 30 && y >= v * .5 ? (T = "solar", E = y >= v || !i.battery ? "On solar" : "On solar and battery") : i.battery ? (T = "battery", E = w ? "On battery through peak" : "On battery") : x ? (T = "grid", E = C ? "On the grid, off-peak" : "On the grid") : (T = "idle", E = "No data"), {
		...l,
		tone: T,
		head: E,
		sub: r.plan ? lo(e, a, m, h, n, t, u) : uo(e, t, n, u)
	};
}
function lo(e, t, n, r, i, a, o) {
	let s = (e) => ia(e, o);
	if (!t) return "Peak Shaver: no data";
	let c = a.energy.tariff, l = tr(c);
	if (r === "peak") return l ? `Peak prices until ${s(l.to)}` : "";
	let u = B(t, "reason") ?? "";
	if (r === "mid-peak") {
		let e = /reach (\d\d):00 with ([\d.]+) kWh against ([\d.]+) kWh/.exec(u);
		return e ? `Will reach ${s(Number(e[1]))} with ${e[2]} kWh. Peak needs ${e[3]}.` : l ? `Peak from ${s(l.from)} to ${s(l.to)}` : "";
	}
	if (r === "top-up") return l ? `Topping up before the ${s(l.from)} peak` : "Topping up before the peak";
	let d = ao(i, a, o);
	return n === "hold" ? `Battery is kept for ${d}` : n === "charge" ? `Charging for ${d}` : !er(c, i) || rr(e, c) ? "No peak prices today" : "";
}
function uo(e, t, n, r) {
	let i = t.energy.tariff;
	if (!i || Yn(i).length < 2) return "";
	let a = n.getHours() + n.getMinutes() / 60, o = $n(i, n, !!rr(e, i)).filter((e) => e.level === 2);
	if (!o.length) return "No peak prices today";
	let s = o.find((e) => a >= e.from && a < e.to);
	if (s) return `Peak prices until ${ia(s.to, r)}`;
	let c = o.find((e) => e.from > a);
	return c ? `Peak from ${ia(c.from, r)} to ${ia(c.to, r)}` : "";
}
function fo(e) {
	let t = e ? Number(e.state) : NaN;
	return Number.isFinite(t) ? t : null;
}
function po(e) {
	let t = e.entities.thermostat, n = e.climate?.zones ?? [];
	return t.length ? [{
		name: n[0]?.name ?? "",
		thermostat: t
	}, ...n.slice(1)] : [];
}
var mo = (e) => e?.attributes.hvac_action === "heating" || e?.attributes.hvac_action === "cooling";
function ho(e, t) {
	let n = po(t).map((t) => ({
		z: t,
		t: t.thermostat.map((t) => R(e, t)).find((e) => e)
	})), r = n.find((e) => mo(e.t)) ?? n.find((e) => e.t) ?? n[0], i = r?.t, a = t.climate?.from_mode ?? [], o = t.entities.acs.map((t) => R(e, t.entity)).filter((e) => !!e && go(e, a.includes(e.entity_id))), s = i?.attributes.hvac_action === "heating", c = i?.attributes.hvac_action === "cooling", l = (!s && !c && o[0] ? z(o[0], "current_temperature") : null) ?? z(i, "current_temperature");
	return {
		thermostat: i,
		heating: s,
		cooling: o,
		...c ? { cools: !0 } : {},
		inside: l,
		zones: n,
		...r ? { zone: r.z } : {}
	};
}
function go(e, t) {
	let n = e.attributes.hvac_action;
	return typeof n == "string" ? n === "cooling" : t && e.state === "cool";
}
function _o(e, t, n) {
	let r = ho(e, t), i = {
		key: "climate",
		name: "Climate"
	}, a = (t) => Nn(e) ? Math.round(t * 2) / 2 : Math.round(t);
	if (!r.zones.length) return yo(e, t, r, a);
	let o = r.zones.length > 1, s = (t) => t.thermostat.every((t) => En(e, t)), c = r.zones.filter((e) => !e.t && !s(e.z)), l = r.thermostat;
	if (!l || o && c.length) {
		let t = (o ? c[0] : r.zones[0])?.z ?? r.zones[0].z, a = t.thermostat[0] ?? "", s = t.thermostat;
		if (!l && (o ? !c.length : s.length > 0 && s.every((t) => En(e, t)))) return {
			...i,
			entity: a,
			tone: "idle",
			head: "Thermostat: no data",
			sub: ""
		};
		let u = s.map((t) => bn(e, t)).find((e) => e), d = u ? new Date(u.last_changed) : null;
		return {
			...i,
			entity: a,
			tone: "trouble",
			head: o ? `${t.name} not answering` : "Thermostat not answering",
			sub: d ? `Since ${bo(d, n, Vn(e))}.` : "No data"
		};
	}
	let u = r.inside === null ? "Inside: no data" : `${H(r.inside)} inside`, d = z(l, "temperature"), f = d === null ? {} : { setpoint: a(d) }, p = (e) => {
		if (!o) return e;
		let t = r.zones.filter((e) => mo(e.t));
		return t.length > 1 ? `${e} \u00b7 ${t.length} zones` : `${e} \u00b7 ${r.zone?.name ?? ""}`;
	};
	if (r.heating) return {
		...i,
		entity: l.entity_id,
		tone: "heat",
		head: u,
		sub: p("Heating"),
		...f
	};
	if (r.cools) return {
		...i,
		entity: l.entity_id,
		tone: "cool",
		head: u,
		sub: p("Cooling"),
		...f
	};
	if (r.cooling.length) return vo(r, i, u, a);
	let m = l.state === "off" ? "Thermostat off" : l.state === "heat" ? "Heat, idle" : l.state === "cool" ? "Cool, idle" : "Auto";
	return {
		...i,
		entity: l.entity_id,
		tone: "idle",
		head: u,
		sub: m,
		...l.state === "off" ? {} : f
	};
}
function vo(e, t, n, r) {
	let i = e.cooling[0], a = z(i, "temperature");
	return {
		...t,
		entity: i.entity_id,
		tone: "cool",
		head: n,
		sub: e.cooling.length > 1 ? `Cooling, ${e.cooling.length} rooms` : "Cooling",
		...a === null ? {} : { setpoint: r(a) }
	};
}
function yo(e, t, n, r) {
	let i = {
		key: "climate",
		name: "Climate"
	}, a = t.entities, o = a.rooms.map((t) => t.entity.map((t) => Pn(e, t)).find((e) => e !== null) ?? null).filter((e) => e !== null), s = o.length ? o.reduce((e, t) => e + t, 0) / o.length : null;
	if (n.cooling.length) return vo(n, i, s === null ? "Inside: no data" : `${H(s)} inside`, r);
	let c = z(R(e, a.weather), "temperature") ?? Pn(e, a.outside), l = a.acs[0]?.entity ?? a.rooms[0]?.entity[0] ?? a.weather;
	return s === null ? {
		...i,
		entity: l,
		tone: "idle",
		head: c === null ? "No data" : `${H(c)} outside`,
		sub: ""
	} : {
		...i,
		entity: l,
		tone: "idle",
		head: `${H(s)} inside`,
		sub: c === null ? "" : `${H(c)} outside`
	};
}
function bo(e, t, n) {
	let r = e.toDateString() === t.toDateString(), i = Sn(e.getHours(), e.getMinutes(), n);
	return r ? i : `${io[e.getDay()]} ${i}`;
}
var xo = (e) => {
	let t = B(e, "entity_picture");
	return t ? { cover: t } : {};
};
function So(e, t, n, r = []) {
	let i = {
		key: "music",
		name: "Music"
	}, { playing: a, paused: o } = za(e, t, n), s = r.filter((n) => qa(e, t, n));
	if (s.length) {
		let n = a[0] ?? o[0], r = n ? `${n.playing ? "" : "Paused · "}${Va(n.lead, Q(e, t, n.lead.entity_id))} in ${n.rooms.join(", ")}` : "Nothing playing";
		return {
			...i,
			entity: n?.lead.entity_id ?? t.play_room,
			tone: "trouble",
			head: `${Un(s)} not answering`,
			sub: r,
			playing: !!n?.playing,
			loaded: !!n
		};
	}
	let c = a[0];
	if (c) {
		let n = a.length - 1, r = c.rooms.join(", ") + (n > 0 ? ` \u00b7 ${n === 1 ? "and one more room" : `and ${n} more`}` : "");
		return {
			...i,
			entity: c.lead.entity_id,
			tone: "music",
			head: Va(c.lead, Q(e, t, c.lead.entity_id)),
			sub: r,
			playing: !0,
			loaded: !0,
			...xo(c.lead)
		};
	}
	let l = o[0];
	return l ? {
		...i,
		entity: l.lead.entity_id,
		tone: "paused",
		head: Va(l.lead, Q(e, t, l.lead.entity_id)),
		sub: `Paused \u00b7 ${l.rooms.join(", ")}`,
		playing: !1,
		loaded: !0,
		...xo(l.lead)
	} : {
		...i,
		entity: t.play_room,
		tone: "idle",
		head: "Nothing playing",
		sub: "",
		playing: !1,
		loaded: !1
	};
}
function Co(e, t, n, r, i) {
	let a = So(e, t, n, r);
	if (a.tone === "trouble") return a;
	let o = {
		key: "music",
		name: "Music",
		entity: i.lead,
		...i.cover ? { cover: i.cover } : {}
	}, s = i.rooms.map((e) => e.name).join(", "), c = R(e, i.lead);
	if (i.kind !== "idle" && c) {
		let r = Va(c, Q(e, t, i.lead));
		if (i.playing) {
			let a = za(e, t, n).playing.filter((e) => e.lead.entity_id !== i.lead).length, c = s + (a > 0 ? ` \u00b7 ${a === 1 ? "and one more room" : `and ${a} more`}` : "");
			return {
				...o,
				tone: "music",
				head: r,
				sub: c,
				playing: !0,
				loaded: !0
			};
		}
		return {
			...o,
			tone: "paused",
			head: r,
			sub: `Paused \u00b7 ${s}`,
			playing: !1,
			loaded: !0
		};
	}
	let l = za(e, t, n).playing.length > 0;
	return {
		key: "music",
		name: "Music",
		entity: i.lead,
		tone: "idle",
		head: "Nothing playing",
		sub: s + (l ? " · music elsewhere" : ""),
		playing: !1,
		loaded: !1
	};
}
function wo(e, t, n, r = !1) {
	let i = R(e, n.lead);
	if (n.kind === "idle" || !i) return "Quiet";
	let a = Va(i, Q(e, t, n.lead));
	return n.playing || r ? a : `Paused \u00b7 ${a}`;
}
function To(e, t, n) {
	let r = t.entities, i = ho(e, t), a = i.heating ? "Heat" : i.cooling.length || i.cools ? "Cooling" : "", o = (r) => Gn(e, r.entity, n, t.silent_hours) === null, s = r.doors.filter((t) => o(t) && Cn(R(e, t.entity))), c = r.windows.filter((t) => o(t) && Cn(R(e, t.entity))), l = R(e, r.lock.entity), u = l ? l.state === "locked" ? "locked" : "unlocked" : "unknown", d = new Set(r.night_lights.filter((t) => Fi(e, t, n, r.sun) === !0).map((e) => e.entity)), f = r.lights.filter((t) => R(e, t.entity)?.state === "on"), p = f.filter((e) => !d.has(e.entity)), m = r.lights.filter((t) => d.has(t.entity) && R(e, t.entity)?.state === "off"), h = [...p.length === 0 ? [] : p.length === 1 ? [`${p[0].name} light on`] : [`${p.length} lights on`], ...m.map((e) => `${e.name} light off`)].join(" · "), g = [...r.doors, ...r.windows].filter((t) => En(e, t.entity)).map((e) => e.name), _ = r.lights.some((t) => En(e, t.entity)), v = [], y = (t) => {
		let n = R(e, t.entity)?.state;
		return `${t.name} ${n === "opening" || n === "closing" ? n : "open"}`;
	};
	s.forEach((e) => v.push(y(e))), c.forEach((e) => v.push(y(e)));
	let b = s.length > 0 || c.length > 0 && a !== "", x = {
		key: "house",
		name: "House",
		lock: u,
		lockEntity: r.lock.entity,
		...r.locks.length > 1 ? { locks: r.locks.length } : {}
	}, S = s[0]?.entity ?? c[0]?.entity ?? r.lock.entity;
	if (!v.length) {
		let e = [h || (f.length || !r.lights.length || _ ? "" : "Lights off")].filter(Boolean).join(" · "), t = g.length ? `${g.length > 2 ? `${g[0]} and ${g.length - 1} more` : Un(g)}: no data` : "All closed";
		return !g.length && e && !r.doors.length && !r.windows.length && !r.locks.length && !r.lock.entity ? {
			...x,
			entity: S,
			tone: "idle",
			head: e,
			sub: ""
		} : {
			...x,
			entity: S,
			tone: "idle",
			head: t,
			sub: e
		};
	}
	let C = v[0], w;
	if (!s.length && a) return w = [`${a === "Heat" ? "Heat is running" : "Cooling is running"}.${i.inside === null ? "" : ` ${H(i.inside)} inside.`}`, ...v.slice(1)], {
		...x,
		entity: S,
		tone: "trouble",
		head: C,
		sub: w.join(" · ")
	};
	w = [];
	let T = s[0] ? R(e, s[0].entity) : void 0;
	return T && w.push(`For ${Hn(T.last_changed, n)}`), a && b && w.push(a === "Heat" ? "Heat is running" : "Cooling is running"), w.push(...v.slice(1)), h && w.push(h), {
		...x,
		entity: S,
		tone: b ? "trouble" : "idle",
		head: C,
		sub: w.join(" · ")
	};
}
function Eo(e, t, n, r = []) {
	let i = t.show;
	return [
		...i.energy ? [co(e, t, n)] : [],
		...i.music ? [So(e, t, n, r)] : [],
		...i.house ? [To(e, t, n)] : [],
		...i.climate ? [_o(e, t, n)] : []
	];
}
// src/model/cards.ts
function Do(e) {
	let t = [
		"upstairs",
		"main",
		"basement"
	], n = [...new Set(e.entities.players.map((e) => e.name))], r = (t) => e.speaker_places.find((e) => e.name === t);
	return n.map((e, t) => ({
		n: e,
		i: t,
		p: r(e)
	})).sort((e, n) => e.p && n.p ? t.indexOf(e.p.floor) - t.indexOf(n.p.floor) || e.p.row - n.p.row || e.p.col - n.p.col : e.p ? -1 : n.p ? 1 : e.i - n.i).map((e) => e.n);
}
function Oo(e, t, n, r = []) {
	let i = Do(t), a = e.states, o = (e) => Ga(a, e)[0] ?? e, s = (e) => t.entities.players.find((t) => t.entity === e)?.name, c = /* @__PURE__ */ new Map();
	for (let n of i) {
		let r = Ka(t, n).filter((t) => R(e, t)), i = r.length ? o(r[0]) : `room:${n}`;
		for (let e of r) {
			let t = o(e);
			if (Ga(a, t).some((e) => s(e) !== n && s(e) !== void 0)) {
				i = t;
				break;
			}
		}
		c.set(i, [...c.get(i) ?? [], n]);
	}
	let l = (e) => n.getTime() - Date.parse(e.last_changed) < t.paused_hours * 36e5, u = Wa(e, t, t.play_room), d = [];
	for (let [n, i] of c) {
		let a = i.map((n) => {
			let i = Ka(t, n), a = i.filter((t) => R(e, t)), o = i.some((t) => !R(e, t) && !En(e, t)), s = i.some((t) => En(e, t)) ? { lost: !0 } : {}, c = a.length && (Q(e, t, a[0]) || Ia(e, a[0], Pa.VOLUME_SET)) ? z(R(e, a[0]), "volume_level") : null, l = a.length && R(e, a[0])?.attributes.is_volume_muted === !0 ? { muted: !0 } : {};
			return {
				name: n,
				ids: i,
				live: a,
				offline: o,
				asked: o && r.includes(n),
				volume: c,
				...s,
				...l
			};
		}), o = a.flatMap((e) => e.live), s = n.startsWith("room:") ? void 0 : R(e, n) ?? R(e, o[0] ?? ""), c = s?.entity_id ?? o[0] ?? a[0].ids[0] ?? "", f = !!s && (s.state === "playing" || s.state === "paused" && l(s)), p = !c || Q(e, t, c), m = p && Na.has(B(s, "source") ?? ""), h = f ? m ? "tv" : "music" : "idle", g = h === "music" ? B(s, "media_title") ?? Va(s, p) : h === "tv" ? "TV" : "", _ = (t) => p || Ia(e, c, t), v = p || h !== "music" || _(s?.state === "playing" ? Pa.PAUSE : Pa.PLAY), y = h === "music" ? B(s, "media_artist") : null, b = a.map((e) => e.volume).filter((e) => e !== null);
		d.push({
			key: i[0],
			kind: h,
			lead: c,
			ids: o,
			rooms: a,
			title: g,
			artist: y && y !== g ? y : "",
			playing: h !== "idle" && s?.state === "playing",
			next: h === "music" && _(Pa.NEXT) && !(B(s, "media_channel") && z(s, "media_duration") === null),
			prev: h === "music" && !B(s, "media_channel") && _(Pa.PREVIOUS),
			cover: h === "music" ? B(s, "entity_picture") ?? null : null,
			on: h === "music" && p ? u.find((e) => Ua(s, e)) ?? null : null,
			volume: b.length ? b.reduce((e, t) => e + t, 0) / b.length : null,
			col: 0,
			...v ? {} : { pp: !1 },
			...a.some((e) => e.live.length) && a.every((e) => !e.live.length || e.muted) ? { muted: !0 } : {}
		});
	}
	return d;
}
function ko(e, t, n) {
	let r = e.map((e) => ({
		...e,
		rooms: [...e.rooms]
	})), i = (e) => r.find((t) => t.rooms.some((t) => t.name === e)), a = (e) => n.indexOf(e);
	for (let e of t) {
		let t = i(e.room), n = e.to === null ? null : i(e.to);
		if (!t || n === t || n === void 0) continue;
		let o = {
			...t.rooms.find((t) => t.name === e.room),
			moving: !0
		};
		t.rooms = t.rooms.filter((t) => t.name !== e.room), t.ids = t.ids.filter((e) => !o.ids.includes(e)), o.ids.includes(t.lead) && (t.lead = t.ids[0] ?? t.lead), n ? (n.rooms = [...n.rooms, o].sort((e, t) => a(e.name) - a(t.name)), n.ids = [...n.ids, ...o.live]) : r.push({
			key: o.name,
			kind: "idle",
			lead: o.live[0] ?? o.ids[0] ?? "",
			ids: [...o.live],
			rooms: [o],
			title: "",
			artist: "",
			playing: !1,
			next: !1,
			prev: !1,
			cover: null,
			on: null,
			volume: o.volume,
			col: 0
		}), r = r.filter((e) => e.rooms.length);
	}
	for (let e of r) {
		let t = e.rooms.map((e) => e.volume).filter((e) => e !== null);
		e.volume = t.length ? t.reduce((e, t) => e + t, 0) / t.length : null, e.key = e.rooms[0].name;
	}
	return r;
}
function Ao(e, t, n) {
	let r = { ...e.key ?? {} }, i = { ...e.rank }, a = { ...e.col }, o = (r) => !n.includes(r) && e.rank[r] !== void 0 && t.key?.[r] !== void 0 && e.key?.[r] === t.key[r], s = Object.keys(e.rank);
	if (t.key && s.length === Object.keys(t.rank).length && s.every((e) => n.includes(e) || o(e))) return {
		rank: { ...t.rank },
		col: { ...t.col },
		key: { ...t.key }
	};
	let c = Object.keys(t.rank).sort((e, n) => t.rank[e] - t.rank[n]), l = n.filter((e) => t.rank[e] !== void 0).sort((e, n) => t.rank[e] - t.rank[n]), u = Math.max(-1, ...Object.values(e.rank)) + 1;
	return l.forEach((n, s) => {
		t.key?.[n] !== void 0 && (r[n] = t.key[n]), t.col[n] !== void 0 && (a[n] = t.col[n]);
		let l = c.find((e) => o(e) && t.key[e] === t.key?.[n]);
		if (l !== void 0) {
			i[n] = e.rank[l];
			return;
		}
		let d = c.find((e) => t.rank[e] > t.rank[n] && o(e));
		i[n] = (d === void 0 ? u : e.rank[d] - .5) + s / 1e3;
	}), {
		rank: i,
		col: a,
		key: r
	};
}
function jo(e, t) {
	let n = e.map((e) => ({ ...e }));
	for (let e = 0; e < 6; e++) {
		let e = [0, 0];
		n.forEach((t) => e[t.col] += No(t) + 8);
		let r = e[0] >= e[1] ? 0 : 1, i = n.filter((e) => e.col === r), a = i[i.length - 1];
		if (!a || i.length < 2 || a.key === t || e[1 - r] + No(a) + 8 >= e[r]) break;
		a.col = 1 - r, n.splice(n.indexOf(a), 1), n.push(a);
	}
	return n;
}
function Mo(e, t) {
	if (e.length < 2 || !e.every((t) => t.col === e[0].col)) return e;
	let n = e[0].col, r = (e) => No(e) + 8, i = e.reduce((e, t) => e + r(t), 0), a = 0, o = /* @__PURE__ */ new Set();
	for (let n of [...e].reverse()) if (n.key !== t) {
		if (o.size && a + r(n) >= i - r(n) || o.size + 1 >= e.length) break;
		o.add(n), i -= r(n), a += r(n);
	}
	let s = 1 - n;
	return [...e.filter((e) => !o.has(e)), ...e.filter((e) => o.has(e)).map((e) => ({
		...e,
		col: s
	}))];
}
function No(e) {
	let t = e.rooms.length;
	return (e.kind === "idle" ? 0 : 45) + (t > 1 ? 37 : 0) + 41 * t + 16;
}
function Po(e, t, n, r = {}) {
	let i = {
		music: 0,
		tv: 1,
		idle: 2
	}, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
	if (t?.key) {
		let n = e.map((e, t) => ({
			c: e,
			i: t
		})).sort((e, t) => t.c.rooms.length - e.c.rooms.length || e.i - t.i);
		for (let { c: e } of n) {
			let n = /* @__PURE__ */ new Map();
			for (let r of e.rooms) {
				if (r.moving) continue;
				let e = t.key[r.name];
				e !== void 0 && !o.has(e) && n.set(e, (n.get(e) ?? 0) + 1);
			}
			let r = null;
			for (let [e, t] of n) (r === null || t > n.get(r)) && (r = e);
			r !== null && (o.add(r), a.set(e, {
				key: r,
				from: e.rooms.find((e) => t.key[e.name] === r).name
			}));
		}
	}
	for (let t of e) {
		if (a.has(t)) continue;
		let e = t.key;
		for (; o.has(e);) e += "+";
		o.add(e), a.set(t, {
			key: e,
			from: null
		});
	}
	let s = (e) => {
		let n = a.get(e).from;
		if (t?.key) return n === null ? Infinity : t.rank[n] ?? Infinity;
		let r = e.rooms.map((e) => t?.rank[e.name]).filter((e) => e !== void 0);
		return r.length ? Math.min(...r) : Infinity;
	}, c = (e, t) => i[e.kind] - i[t.kind] || t.rooms.length - e.rooms.length || n.indexOf(e.key) - n.indexOf(t.key), l = [...e].sort((e, t) => s(e) - s(t) || c(e, t)), u = [0, 0], d = l.map((e) => {
		let n = a.get(e).from, r = [...e.rooms].map((e) => e.name).sort((e, n) => (t?.rank[e] ?? Infinity) - (t?.rank[n] ?? Infinity)), i = (t?.key ? n === null ? void 0 : t.col[n] : r.map((e) => t?.col[e]).find((e) => e !== void 0)) ?? +(u[1] < u[0]);
		return u[i] += No(e) + 8, {
			...e,
			key: a.get(e).key,
			col: i
		};
	});
	r.level !== void 0 && (d = jo(d, r.level)), r.fill !== void 0 && (d = Mo(d, r.fill));
	let f = {
		rank: {},
		col: {},
		key: {}
	};
	return d.forEach((e, t) => e.rooms.forEach((n) => (f.rank[n.name] = t, f.col[n.name] = e.col, f.key[n.name] = e.key))), {
		cards: d,
		mem: f
	};
}
function Fo(e, t) {
	let n = t - (e.volume ?? 0);
	return e.rooms.filter((e) => e.live.length && e.volume !== null).map((e) => ({
		ids: e.live,
		was: e.volume,
		level: Math.max(0, Math.min(1, Math.round((e.volume + n) * 100) / 100))
	})).filter((e) => Math.abs(e.level - e.was) >= .005).map(({ ids: e, level: t }) => ({
		ids: e,
		level: t
	}));
}
function Io(e) {
	return Math.max(3, Math.floor((e - 12 + 5) / 105));
}
function Lo(e, t, n) {
	if (t <= 0 || e <= 0) return {
		shown: 0,
		dots: !1
	};
	let r = t * n;
	return e <= r ? {
		shown: e,
		dots: !1
	} : {
		shown: r - 1,
		dots: !0
	};
}
// src/model/rest.ts
var Ro = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
], zo = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
], Bo = {
	"clear-night": "Clear",
	cloudy: "Cloudy",
	exceptional: "Severe",
	fog: "Fog",
	hail: "Hail",
	lightning: "Storms",
	"lightning-rainy": "Storms",
	partlycloudy: "Partly cloudy",
	pouring: "Heavy rain",
	rainy: "Rain",
	snowy: "Snow",
	"snowy-rainy": "Sleet",
	sunny: "Sunny",
	windy: "Windy",
	"windy-variant": "Windy"
}, Vo = {
	sunny: "sun",
	"clear-night": "moon",
	partlycloudy: "part",
	cloudy: "cloud",
	fog: "fog",
	rainy: "rain",
	pouring: "pour",
	snowy: "snow",
	"snowy-rainy": "sleet",
	hail: "hail",
	lightning: "bolt",
	"lightning-rainy": "boltrain",
	windy: "wind",
	"windy-variant": "windcloud",
	exceptional: "alert"
};
function Ho(e, t = !1) {
	return typeof e == "string" ? e === "partlycloudy" && t ? "partnight" : Vo[e] ?? null : null;
}
function Uo(e) {
	return typeof e == "string" ? Bo[e] ?? e.charAt(0).toUpperCase() + e.slice(1) : "";
}
function Wo(e, t = !1) {
	return `${t ? String(e.getHours()).padStart(2, "0") : String((e.getHours() + 11) % 12 + 1)}:${String(e.getMinutes()).padStart(2, "0")}`;
}
function Go(e) {
	return `${Ro[e.getDay()]}, ${zo[e.getMonth()]} ${e.getDate()}`;
}
function Ko(e, t, n, r, i, a) {
	let o = a?.lead ?? t.play_room, s = R(e, o), c = a ? Un(a.rooms) : t.entities.players.find((e) => e.entity === t.play_room)?.name ?? "", l = !!r && r.entity === o && r.tone !== "idle", u = o && !Q(e, t, o) ? (i ?? []).slice(0, 6).map((e) => ({
		name: e.name,
		loaded: !1
	})) : Wa(e, t, o).slice(0, 6).map((e) => ({
		name: e,
		loaded: l && Ua(s, e)
	})), d = R(e, t.entities.weather), f = z(d, "temperature"), p = z(d, "apparent_temperature"), m = R(e, t.entities.sun)?.state === "below_horizon";
	return {
		clock: Wo(n, Vn(e)),
		date: Go(n),
		playIn: c ? `Play in ${c}` : "Play",
		player: o,
		favorites: u,
		loadedTone: r?.tone ?? "idle",
		temp: f === null ? "" : H(f),
		cond: d ? Uo(d.state) : "No data",
		sky: d ? d.state : "",
		glyph: d ? Ho(d.state, m) : null,
		feels: p === null ? "" : `Feels like ${H(p)}`,
		weather: t.entities.weather
	};
}
var qo = (e) => typeof e == "number" && Number.isFinite(e) ? e : null;
function Jo(e, t, n, r, i, a = !1, o = {}) {
	let s = (n === "daily" ? Array.isArray(t) ? t : [] : Zo(t)).filter((e) => typeof e.datetime == "string")[r];
	if (!s) return null;
	let c = new Date(s.datetime).toDateString(), l = (Array.isArray(e) ? e : []).filter((e) => typeof e.datetime == "string" && new Date(e.datetime).toDateString() === c && Date.parse(e.datetime) > i.getTime() - 18e5), u = Math.ceil(l.length / 8) || 1, d = l.filter((e, t) => t % u === 0).map((e) => {
		let t = new Date(e.datetime).getHours(), n = typeof e.is_daytime == "boolean" ? !e.is_daytime : t < 6 || t >= 18, r = qo(e.precipitation_probability);
		return {
			time: Sn(t, 0, a),
			temp: qo(e.temperature) === null ? "" : H(e.temperature),
			sky: e.condition ?? "",
			cond: Uo(e.condition),
			glyph: Ho(e.condition, n),
			rain: r !== null && r >= 20 ? `${Math.round(r)}%` : ""
		};
	}), f = [];
	if (n === "daily") {
		let e = qo(s.precipitation_probability), t = qo(s.precipitation), n = qo(s.wind_speed), r = qo(s.humidity);
		e !== null && f.push(e > 0 ? `Rain ${Math.round(e)}%${t ? `, ${t} ${o.rain ?? ""}`.trimEnd() : ""}` : "No rain"), n !== null && f.push(`Wind ${Math.round(n)}${o.wind ? ` ${o.wind}` : ""}`), r !== null && f.push(`Humidity ${Math.round(r)}%`);
	}
	return d.length || f.length ? {
		hours: d,
		facts: f
	} : null;
}
function Yo(e) {
	return typeof e != "number" || e & 1 ? "daily" : e & 4 ? "twice_daily" : e & 2 ? "hourly" : "daily";
}
var Xo = [
	"exceptional",
	"lightning-rainy",
	"lightning",
	"hail",
	"snowy-rainy",
	"snowy",
	"pouring",
	"rainy",
	"fog",
	"windy-variant",
	"windy",
	"cloudy",
	"partlycloudy",
	"sunny",
	"clear-night"
];
function Zo(e) {
	let t = (Array.isArray(e) ? e : []).filter((e) => typeof e.datetime == "string" && Number.isFinite(Date.parse(e.datetime))), n = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = new Date(e.datetime).toDateString();
		n.set(t, [...n.get(t) ?? [], e]);
	}
	return [...n.values()].map((e) => {
		let t = e.flatMap((e) => [e.temperature, e.templow]).filter((e) => typeof e == "number" && Number.isFinite(e)), n = e.filter((e) => e.is_daytime !== !1), r = e.filter((e) => e.is_daytime === !1), i = [...(n.length ? n : e).map((e) => e.condition === "clear-night" ? "sunny" : e.condition).filter((e) => typeof e == "string")].sort((e, t) => (Xo.indexOf(e) + 99) % 99 - (Xo.indexOf(t) + 99) % 99)[0], a = e.every((e) => typeof e.is_daytime == "boolean") && e.length <= 2, o = { datetime: e[0].datetime };
		return t.length && n.length && (o.temperature = Math.max(...t)), t.length && (!a || r.length) && (o.templow = Math.min(...t)), i && (o.condition = i), o;
	});
}
function Qo(e, t, n = "daily") {
	let r = n === "daily" ? Array.isArray(e) ? e : [] : Zo(e), i = t.toDateString();
	return r.filter((e) => typeof e.datetime == "string").slice(0, 5).map((e) => {
		let t = new Date(e.datetime);
		return {
			day: t.toDateString() === i ? "Today" : Ro[t.getDay()].slice(0, 3),
			hi: typeof e.temperature == "number" ? H(e.temperature) : "",
			lo: typeof e.templow == "number" ? H(e.templow) : "",
			cond: Uo(e.condition),
			sky: typeof e.condition == "string" ? e.condition : ""
		};
	});
}
// src/model/history.ts
var $o = /* @__PURE__ */ new Set([
	"unavailable",
	"unknown",
	""
]), es = (e) => e.s === "on";
function ts(e, t) {
	let n = e.a?.hvac_action ?? t?.a?.hvac_action;
	return typeof n == "string" ? n === "heating" || n === "cooling" : !$o.has(e.s) && e.s !== "off";
}
function ns(e, t, n, r) {
	let i = [], a = null, o;
	for (let s of e ?? []) {
		let e = Math.max(t, (s.lu ?? s.lc ?? 0) * 1e3);
		if (e > n) break;
		let c = r(s, o);
		s.a && (o = s), c && !a ? a = {
			from: e,
			to: null
		} : !c && a && (a.to = e, a.to > a.from && i.push(a), a = null);
	}
	return a && i.push(a), i;
}
function rs(e, t) {
	return e.reduce((e, n) => e + Math.max(0, (n.to ?? t) - n.from), 0);
}
function is(e) {
	let t = Math.max(1, Math.round(e / 6e4));
	if (t < 60) return `${t} min`;
	let n = Math.floor(t / 60), r = t % 60;
	return r ? `${n} h ${r} min` : `${n} h`;
}
var as = (e) => (e ?? []).filter((e) => !$o.has(e.s));
function os(e, t, n = 6) {
	let r = as(e), i = t.getTime(), a = [];
	for (let e = n; e >= 0; e--) {
		let n = new Date(t);
		n.setHours(0, 0, 0, 0), n.setDate(n.getDate() - e);
		let o = new Date(n);
		o.setDate(o.getDate() + 1);
		let s = n.getTime(), c = o.getTime() - s, l = Math.min(i, o.getTime()), u = ns(r, s, l, es).map((e) => [(e.from - s) / c, ((e.to ?? l) - s) / c]);
		a.push({
			day: s,
			today: e === 0,
			on: u
		});
	}
	return a;
}
function ss(e, t, n) {
	let r = ns(as(e), t, n, es), i = r[r.length - 1], a = !!i && i.to === null, o = (e) => e.from <= t ? null : e.from;
	return a ? {
		open: a,
		since: o(i),
		last: o(i)
	} : {
		open: a,
		since: null,
		last: i ? o(i) : null
	};
}
// src/model/climate.ts
var cs = "No data", ls = 2, us = 2, ds = 1, fs = {
	heat: "Heat",
	cool: "Cool",
	heat_cool: "Heat and cool",
	auto: "Auto",
	dry: "Dry",
	fan_only: "Fan",
	off: "Off"
}, ps = (e) => fs[e] ?? e, ms = (e) => e.reduce((e, t) => e + t, 0) / e.length, hs = (e) => {
	let t = [...e].sort((e, t) => e - t), n = Math.floor(t.length / 2);
	return t.length % 2 ? t[n] : (t[n - 1] + t[n]) / 2;
}, gs = {
	upstairs: "Upstairs",
	main: "The main floor",
	basement: "The basement"
}, _s = [
	"upstairs",
	"main",
	"basement"
];
function vs(e, t = !1) {
	let n = t ? us : 3, r = t ? ds : ls, i = e.filter((e) => e.temp !== null), a = {
		text: "",
		names: []
	};
	if (i.length < 3) return a;
	let o = (e) => `${H(Math.abs(e))} ${e > 0 ? "warmer" : "colder"} than the rest`;
	for (let e of _s) {
		let t = i.filter((t) => t.floor === e), a = i.filter((t) => t.floor !== e);
		if (t.length < 2 || !a.length) continue;
		let s = t.map((e) => e.temp), c = a.map((e) => e.temp), l = Math.min(...s) - Math.max(...c) >= r || Math.min(...c) - Math.max(...s) >= r, u = Math.round(ms(s) - ms(c));
		if (l && Math.abs(u) >= n) return {
			text: `${gs[e]} is ${o(u)}`,
			names: t.map((e) => e.name)
		};
	}
	let s = null;
	for (let e of i) {
		let t = Math.round(e.temp - hs(i.filter((t) => t !== e).map((e) => e.temp)));
		Math.abs(t) >= n && (!s || Math.abs(t) > Math.abs(s.d)) && (s = {
			name: e.name,
			d: t
		});
	}
	return s ? {
		text: `${s.name} is ${o(s.d)}`,
		names: [s.name]
	} : a;
}
function ys(e, t, n, r, i) {
	let a = i, o = t.entities, s = ho(e, t), c = R(e, r.entity), l = r.tone === "cool" ? "Cooling" : "Heat";
	Vn(e);
	let u = r.tone === "trouble" || !c ? null : {
		entity: c.entity_id,
		setpoint: r.setpoint ?? null
	}, d = (t) => Nn(e) ? Math.round(t * 2) / 2 : Math.round(t), f = s.zones.length > 1 ? s.zones.map((e) => {
		let t = z(e.t, "temperature"), n = e.t && e.t.state !== "off" && t !== null ? d(t) : null;
		return {
			name: e.z.name,
			entity: e.t?.entity_id ?? e.z.thermostat[0] ?? "",
			setpoint: n,
			word: e.t ? ps(e.t.state) : cs
		};
	}) : void 0, p = s.zones.length > 0 || o.acs.length > 0;
	r.entity.startsWith("climate.") || (a = null);
	let m = R(e, o.weather), h = z(m, "temperature") ?? Pn(e, o.outside), g = z(m, "apparent_temperature"), _ = z(m, "humidity"), v = z(m, "wind_speed"), y = B(m, "wind_speed_unit") ?? "mph", b = R(e, o.sun)?.state === "below_horizon", x = [];
	_ !== null && x.push(["Humidity", `${Math.round(_)}%`]), v !== null && x.push(["Wind", `${Math.round(v)} ${y}`]);
	let S = xn(e, o.air.co2), C = xn(e, o.air.humidity), w = xn(e, o.air.aqi), T = [];
	S !== null && T.push(["CO2", `${Math.round(S)} ppm`]), C !== null && T.push(["Humidity", `${Math.round(C)}%`]), w !== null && T.push(["Air quality index", String(Math.round(w))]);
	let E = 0, ee = o.rooms.map((n, r) => {
		let i = n.entity.find((t) => xn(e, t) !== null), a = i ? Pn(e, i) : null, o = t.places.find((e) => e.name === n.name), s = o ? {
			floor: o.floor,
			row: o.row,
			col: o.col
		} : {
			floor: "main",
			row: 99,
			col: E++ % 3
		};
		return {
			name: n.name,
			entity: i ?? n.entity[0] ?? "",
			temp: a,
			key: `room:${r}`,
			first: r === 0,
			...s
		};
	}), te = vs(ee, Nn(e)), ne = [];
	for (let e of _s) {
		let t = ee.filter((t) => t.floor === e);
		if (!t.length) continue;
		let n = [...new Set(t.map((e) => e.row))].sort((e, t) => e - t), r = t.map((e) => ({
			name: e.name,
			row: n.indexOf(e.row),
			col: e.col,
			temp: e.temp,
			value: e.temp === null ? cs : H(e.temp),
			odd: te.names.includes(e.name),
			key: e.key,
			entity: e.entity
		})).sort((e, t) => e.row - t.row || e.col - t.col);
		ne.push({
			floor: e,
			rows: n.length,
			rooms: r
		});
	}
	let re = n.getTime(), ie = a ? rs(a, re) : null, ae = a?.some((e) => e.to === null) ?? !1, oe = [], se = s.zones.length > 1;
	for (let e of se ? s.zones : s.zones.slice(0, 1)) {
		let t = se ? e.t : s.thermostat, n = se ? e.z.name : "Thermostat";
		if (!t) oe.push({
			name: n,
			value: cs,
			bar: null,
			act: {
				kind: "more",
				entity: e.z.thermostat[0] ?? ""
			}
		});
		else {
			let e = z(t, "temperature"), r = t.attributes.hvac_action, i = t.state === "off" ? "Off" : r === "heating" ? "Heating" : r === "cooling" ? "Cooling" : `${ps(t.state)}, idle${e === null ? "" : `, set to ${H(e)}`}`;
			oe.push({
				name: n,
				value: i,
				bar: null,
				act: {
					kind: "more",
					entity: t.entity_id
				}
			});
		}
	}
	for (let t of o.acs) {
		let n = R(e, t.entity), r = z(n, "temperature"), i = n ? n.state === "off" ? "Off" : `${ps(n.state)}${r === null ? "" : ` to ${H(r)}`}` : cs;
		oe.push({
			name: t.name,
			value: i,
			bar: null,
			act: {
				kind: "more",
				entity: t.entity
			}
		});
	}
	let ce = ie === null ? null : ie / 36e5, le = ce === null ? cs : ce < 1 ? String(Math.round(ce * 60)) : ce.toFixed(1), ue = ce === null ? "" : ce < 1 ? "min" : "h", de = ae ? `${l.toLowerCase()} so far today` : `${l.toLowerCase()} ran today`, fe = [h === null ? {
		key: "outside",
		big: cs,
		unit: "",
		note: "outside",
		known: !1
	} : {
		key: "outside",
		big: H(h),
		unit: "",
		note: g === null ? "outside" : `outside, feels ${H(g)}`,
		known: !0,
		glyph: m ? Ho(m.state, b) : null,
		sky: m ? Uo(m.state) : ""
	}, ...p ? [{
		key: "ran",
		big: le,
		unit: ue,
		note: de,
		known: ce !== null
	}] : []], pe = { outside: {
		title: "Outside",
		now: h === null ? cs : H(h),
		rows: [],
		chart: {
			entity: o.outside,
			unit: "deg"
		},
		lines: x
	} };
	p && (pe.ran = {
		title: `${l} today`,
		now: ce === null ? cs : is(ie),
		rows: oe.filter((e) => se || !u || e.act?.kind !== "more" || e.act.entity !== u.entity)
	});
	for (let e of ee) pe[e.key] = {
		title: e.name,
		now: e.temp === null ? cs : H(e.temp),
		rows: [],
		chart: {
			entity: e.entity,
			unit: "deg"
		},
		lines: e.first ? T : []
	};
	return {
		ctl: u,
		figures: fe,
		floors: ne,
		odd: te.text,
		panels: pe,
		first: null,
		...f ? { zones: f } : {}
	};
}
function bs(e, t, n) {
	let r = [], i = null;
	for (let a of e ?? []) {
		let e = Math.max(t, (a.lu ?? a.lc ?? 0) * 1e3);
		if (e > n) break;
		if (!a.a) continue;
		let o = typeof a.a.temperature == "number" && a.s !== "off" ? a.a.temperature : null;
		o !== i && (i !== null && r.push({
			t: e,
			v: i
		}), o === null ? r.push(null) : r.push({
			t: e,
			v: o
		}), i = o);
	}
	return i !== null && r.push({
		t: n,
		v: i
	}), r;
}
function xs(e, t, n = 6) {
	let r = t.getTime(), i = [];
	for (let a = n; a >= 0; a--) {
		let n = X(t, a), o = a ? X(t, a - 1) : r, s = e ? rs(ns(e, n, o, ts), o) : null, c = s === null ? null : s / 36e5;
		i.push({
			label: a ? new Date(n).toLocaleDateString("en-US", { weekday: "short" }) : "Today",
			cost: c,
			value: c === null ? "-" : c.toFixed(1),
			today: !a,
			day: n
		});
	}
	return i;
}
function Ss(e, t, n) {
	let r = e ? ns(e, t, n, ts) : [], i = bs(e, t, n).filter((e) => e !== null), a = [];
	for (let e of i) e.t <= t + 6e4 && a.length && a[a.length - 1].t <= t + 6e4 && a.pop(), a.length && a[a.length - 1].v === e.v || a.push(e);
	let o = [];
	return a.forEach((e, n) => {
		let r = a[n + 1];
		r && r.t - e.t < 6e5 && e.t > t || o.length && o[o.length - 1].v === e.v || o.push(e);
	}), {
		runs: r,
		sets: o
	};
}
function Cs(e, t) {
	let n = e.filter((e) => !!e && Number.isFinite(e.v)).sort((e, t) => e.t - t.t), r = 0, i = 0, a = Infinity, o = -Infinity;
	for (let e of t) {
		let t = Math.min(e.startMs, e.endMs), s = Math.max(e.startMs, e.endMs), c = n.findIndex((e) => e.t > t);
		c === -1 && (c = n.length);
		let l = c > 0 ? n[c - 1] : n[c], u = Math.max(t, l?.t ?? s);
		if (!(!l || u >= s)) {
			a = Math.min(a, l.v), o = Math.max(o, l.v);
			for (let e = c; e < n.length && n[e].t < s; e++) {
				let t = n[e];
				t.t > u && (r += l.v * (t.t - u), i += t.t - u, u = t.t), l = t, a = Math.min(a, t.v), o = Math.max(o, t.v);
			}
			r += l.v * (s - u), i += s - u;
		}
	}
	return i > 0 ? {
		avg: r / i,
		lo: a,
		hi: o
	} : null;
}
function ws(e, t) {
	let n = null;
	for (let r of e ?? []) if (r) {
		if (r.t > t) break;
		n = r.v;
	}
	return n;
}
// src/language/tokens.ts
function Ts(e) {
	let t = e.replace("#", "");
	return [
		0,
		2,
		4
	].map((e) => parseInt(t.substring(e, e + 2), 16) / 255);
}
var Es = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4, Ds = (e) => e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
function Os([e, t, n]) {
	let [r, i, a] = [
		Es(e),
		Es(t),
		Es(n)
	], o = Math.cbrt(.4122214708 * r + .5363325363 * i + .0514459929 * a), s = Math.cbrt(.2119034982 * r + .6806995451 * i + .1073969566 * a), c = Math.cbrt(.0883024619 * r + .2817188376 * i + .6299787005 * a);
	return [
		.2104542553 * o + .793617785 * s - .0040720468 * c,
		1.9779984951 * o - 2.428592205 * s + .4505937099 * c,
		.0259040371 * o + .7827717662 * s - .808675766 * c
	];
}
function ks([e, t, n]) {
	let r = (e + .3963377774 * t + .2158037573 * n) ** 3, i = (e - .1055613458 * t - .0638541728 * n) ** 3, a = (e - .0894841775 * t - 1.291485548 * n) ** 3;
	return [
		4.0767416621 * r - 3.3077115913 * i + .2309699292 * a,
		-1.2684380046 * r + 2.6097574011 * i - .3413193965 * a,
		-.0041960863 * r - .7034186147 * i + 1.707614701 * a
	].map((e) => Math.min(1, Math.max(0, Ds(e))));
}
function As(e) {
	return "#" + e.map((e) => Math.round(e * 255).toString(16).padStart(2, "0")).join("");
}
function js(e, t, n) {
	let r = Os(Ts(e)), i = Os(Ts(n));
	return As(ks([
		0,
		1,
		2
	].map((e) => r[e] * t + i[e] * (1 - t))));
}
function Ms(e, t, n = 1) {
	let r = Os(Ts(e));
	return As(ks([
		t,
		r[1] * n,
		r[2] * n
	]));
}
function Ns(e, t) {
	let n = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+))?\s*\)/.exec(e);
	if (!n) return e;
	let r = n[4] === void 0 ? 1 : Number(n[4]), i = Ts(t);
	return As([
		1,
		2,
		3
	].map((e, t) => Number(n[e]) / 255 * r + i[t] * (1 - r)));
}
function Ps(e, t, n) {
	return n ? {
		bg: Ms(e, t === "sunny" ? .52 : t === "partlycloudy" ? .49 : .46),
		ink: Ls
	} : {
		bg: Ms(e, .9, .55),
		ink: Ms(e, .36, .8)
	};
}
function Fs(e) {
	let [t, n, r] = Ts(e).map(Es);
	return .2126 * t + .7152 * n + .0722 * r;
}
function Is(e) {
	return 1.05 / (Fs(e) + .05) < 4.5;
}
var Ls = "#ffffff", Rs = "#000000";
function zs(e, t) {
	let n = (t) => t === "paused" ? e.music : e[t], r = {};
	for (let i of [
		"grid",
		"solar",
		"battery",
		"heat",
		"cool",
		"music",
		"paused",
		"idle",
		"trouble"
	]) if (t) {
		let t = i === "paused" ? js(e.music, .45, e.idle) : n(i), a = Is(t);
		r[i] = {
			bg: t,
			ink: a ? js(t, .18, Rs) : Ls,
			track: a ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.2)",
			panel: "rgba(0,0,0,.2)"
		};
	} else r[i] = {
		bg: i === "paused" ? js(e.music, .1, Ls) : js(n(i), .22, Ls),
		ink: js(n(i), .45, Rs),
		track: "rgba(0,0,0,.1)",
		panel: "rgba(255,255,255,.55)"
	};
	return {
		dark: t,
		ground: t ? "#0d0f12" : "#eff1f4",
		stage: t ? {
			bg: e.idle,
			ink: "#f3f4f6",
			track: "rgba(255,255,255,.2)",
			panel: "rgba(0,0,0,.2)"
		} : {
			bg: js(e.idle, .22, Ls),
			ink: js(e.idle, .45, Rs),
			track: "rgba(0,0,0,.1)",
			panel: "rgba(255,255,255,.55)"
		},
		raise: t ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.06)",
		tone: r
	};
}
function Bs(e) {
	return `--bg:${e.bg};--ink:${e.ink};--track:${e.track};--panel:${e.panel}`;
}
// src/card/icons.ts
var Vs = "M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21";
function Hs(e, t) {
	switch (e) {
		case "door": return t ? O`<path d=${Vs}></path><path d="M3 21h18"></path>
            <path class="solid" d="M6 3.4l7 2.3V22.6L6 21z"></path>` : O`<path d=${Vs}></path><path d="M3 21h18"></path>
            <circle class="solid" cx="14.6" cy="12.6" r="1.25"></circle>`;
		case "window": return t ? O`<rect x="4" y="4" width="16" height="16" rx="1.5"></rect><path d="M12 4v7"></path>
            <path class="solid" d="M4 10h16v3.4H4z"></path>` : O`<rect x="4" y="4" width="16" height="16" rx="1.5"></rect><path d="M12 4v16M4 12h16"></path>`;
		case "light": return t ? O`<path class="solid" d="M12 5.2a5.3 5.3 0 0 0-3.1 9.6c.5.4.8.9.8 1.5v.7h4.6v-.7c0-.6.3-1.1.8-1.5A5.3 5.3 0 0 0 12 5.2z"></path>
            <path d="M9.8 19.6h4.4M10.6 22h2.8M12 .9v1.8M4.4 3.6l1.3 1.3M19.6 3.6l-1.3 1.3M1.6 10.4h1.8M20.6 10.4h1.8"></path>` : O`<path d="M12 5.2a5.3 5.3 0 0 0-3.1 9.6c.5.4.8.9.8 1.5v.7h4.6v-.7c0-.6.3-1.1.8-1.5A5.3 5.3 0 0 0 12 5.2z"></path>
            <path d="M9.8 19.6h4.4M10.6 22h2.8"></path>`;
		case "lock": return t ? O`<rect class="solid" x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7.5a4 4 0 0 1 7.7-1.6"></path>` : O`<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7.5a4 4 0 0 1 8 0V11"></path>
            <circle class="solid" cx="12" cy="16" r="1.4"></circle>`;
		case "sound": return t ? O`<path class="solid" d="M3 9.5h3.6L11.5 5v14l-4.9-4.5H3z"></path><path d="M15 9a4.2 4.2 0 0 1 0 6M18 6.2a8 8 0 0 1 0 11.6"></path>` : O`<path class="solid" d="M3 9.5h3.6L11.5 5v14l-4.9-4.5H3z"></path><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"></path>`;
		case "pause": return O`<rect class="solid" x="6" y="5" width="4" height="14" rx="1"></rect><rect class="solid" x="14" y="5" width="4" height="14" rx="1"></rect>`;
		case "play": return O`<path class="solid" d="M7 4.8v14.4L19 12z"></path>`;
		case "next": return O`<path class="solid" d="M5.5 5.5v13L15.5 12z"></path><path d="M18.5 5.5v13"></path>`;
		case "prev": return O`<path class="solid" d="M18.5 5.5v13L8.5 12z"></path><path d="M5.5 5.5v13"></path>`;
		case "note": return O`<path class="solid" d="M12 3.5v10.3a3.6 3.6 0 1 0 1.8 3.1V7.6h4.2V3.5z"></path>`;
		case "tv": return O`<rect x="3" y="5" width="18" height="12" rx="1.5"></rect><path d="M8.5 20.5h7"></path>`;
		case "dots": return O`<circle class="solid" cx="5" cy="12" r="2"></circle><circle class="solid" cx="12" cy="12" r="2"></circle><circle class="solid" cx="19" cy="12" r="2"></circle>`;
		case "search": return O`<circle cx="10.5" cy="10.5" r="6"></circle><path d="M15 15l5.5 5.5"></path>`;
		case "close": return O`<path d="M6 6l12 12M18 6L6 18"></path>`;
		case "more": return O`<path d="M9.5 6l6 6-6 6"></path>`;
		case "past": return O`<circle cx="12" cy="12" r="8"></circle><path d="M12 7.5V12l3 2"></path>`;
		case "list": return O`<path d="M4 7h11M4 12h11M4 17h6"></path><path class="solid" d="M14.5 14.2l6 3.4-6 3.4z"></path>`;
		case "grip": return O`<path d="M5 9.5h14M5 14.5h14"></path>`;
		case "undo": return O`<path d="M8.5 5l-4 4 4 4"></path><path d="M4.5 9H14a5 5 0 0 1 0 10H9"></path>`;
		case "sleep": return O`<path class="solid" d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5A8.5 8.5 0 0 0 19.5 14.6Z"></path>`;
	}
}
function $(e, t) {
	return O`<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${Hs(e, t)}</svg>`;
}
var Us = "M6.5 18H17.5A3.5 3.5 0 0 0 18 11.04A6 6 0 0 0 6.6 10.5A3.75 3.75 0 0 0 6.5 18Z", Ws = "M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5A8.5 8.5 0 0 0 19.5 14.6Z", Gs = "M13 14.4l-3.1 4.7h2.7l-1.1 3.7 4.1-5.4h-2.7l1.3-3z";
function Ks(e) {
	let t = O`<path d=${Us} transform="translate(0 -4.5)"></path>`, n = O`<g transform="translate(3.4 3.6) scale(.86)"><path class="bgf ns" d=${Us}></path></g>`;
	switch (e) {
		case "sun": return O`<circle cx="12" cy="12" r="4"></circle><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55"></path>`;
		case "moon": return O`<path d=${Ws}></path>`;
		case "part": return O`<circle cx="8.6" cy="8.6" r="3.3"></circle><path d="M8.6 2.4v1.6M2.4 8.6h1.6M4.2 4.2l1.1 1.1M13 4.2l-1.1 1.1M4.2 13l1.1-1.1"></path>${n}`;
		case "partnight": return O`<g transform="translate(.6 .4) scale(.58)"><path class="ns" d=${Ws}></path></g>${n}`;
		case "cloud": return O`<path d=${Us}></path>`;
		case "fog": return O`${t}<path d="M4 16.8h11.5M8.5 20.4h11.5"></path>`;
		case "rain": return O`${t}<path d="M8.6 16.6l-1.2 3.2M12.6 16.6l-1.2 3.2M16.6 16.6l-1.2 3.2"></path>`;
		case "pour": return O`${t}<path d="M7.4 16.4l-1.8 5M11 16.4l-1.8 5M14.6 16.4l-1.8 5M18.2 16.4l-1.8 5"></path>`;
		case "snow": return O`${t}<path d="M8 16.6v3M6.5 18.1h3M16 16.6v3M14.5 18.1h3M12 19.3v3M10.5 20.8h3"></path>`;
		case "sleet": return O`${t}<path d="M8.6 16.6l-1.2 3.2M16.4 16.6l-1.2 3.2M12 18.8v3M10.5 20.3h3"></path>`;
		case "hail": return O`${t}<circle class="solid" cx="8" cy="18" r="1.3"></circle><circle class="solid" cx="12.2" cy="20.6" r="1.3"></circle><circle class="solid" cx="16.4" cy="18" r="1.3"></circle>`;
		case "bolt": return O`${t}<path class="solid" d=${Gs}></path>`;
		case "boltrain": return O`${t}<path class="solid" d=${Gs}></path><path d="M7.4 16.6l-1.2 3.2M18.4 16.6l-1.2 3.2"></path>`;
		case "wind": return O`<path d="M3 8.6h10.6a2.6 2.6 0 1 0-2.6-2.6M3 12.6h15.4a2.6 2.6 0 1 1-2.6 2.6M3 16.6h8"></path>`;
		case "windcloud": return O`${t}<path d="M3.5 17.2h11.2a2.1 2.1 0 1 1-2.1 2.1M7 20.8h4"></path>`;
		case "alert": return O`<path d="M12 3.6L21.4 20H2.6Z"></path><path d="M12 9.6v4.6"></path><circle class="solid" cx="12" cy="17.2" r="1.05"></circle>`;
	}
}
function qs(e, t) {
	return O`<svg class="wg" viewBox="0 0 24 24" role="img" aria-label=${t}>${Ks(e)}</svg>`;
}
// src/model/backgrounds.ts
function Js(e) {
	let t = e?.children;
	return Array.isArray(t) ? t.filter((e) => typeof e?.media_content_id == "string" && (e.media_class === "image" || String(e.media_content_type ?? "").startsWith("image/"))).map((e) => e.media_content_id) : [];
}
function Ys(e, t, n, r = Math.random) {
	if (!t.length) return {
		id: null,
		left: []
	};
	let i = e.filter((e) => t.includes(e) && e !== n);
	if (!i.length) {
		i = t.filter((e) => e !== n || t.length === 1);
		for (let e = i.length - 1; e > 0; e--) {
			let t = Math.floor(r() * (e + 1));
			[i[e], i[t]] = [i[t], i[e]];
		}
	}
	let [a, ...o] = i;
	return {
		id: a ?? null,
		left: o
	};
}
var Xs = (e) => new Set(e.map((e) => e.split("/").pop().toLowerCase()));
function Zs(e, t) {
	let n = e.replace(/\.[^.]*$/, "").normalize("NFKD").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, 60) || "picture", r = `${n}.jpg`;
	for (let e = 2; t.has(r.toLowerCase()); e++) r = `${n}-${e}.jpg`;
	return r;
}
// src/model/starter.ts
var Qs = "starter", $s = "starter:", ec = [
	{
		id: "aic-64818",
		aic: "a38e2828-ec6f-ece1-a30f-70243449197b",
		title: "Stacks of Wheat (End of Summer)",
		by: "Claude Monet"
	},
	{
		id: "aic-90048",
		aic: "18092196-50ae-3ff1-9205-1b3110e966c3",
		title: "Distant View of Niagara Falls",
		by: "Thomas Cole"
	},
	{
		id: "aic-14598",
		aic: "95be2572-b53d-8e7b-abc9-10eb48d4fa5d",
		title: "The Beach at Sainte-Adresse",
		by: "Claude Monet"
	},
	{
		id: "aic-869",
		aic: "237c25a2-6051-a8e7-1610-a01938d4deab",
		title: "The Watermill with the Great Red Roof",
		by: "Meindert Hobbema"
	},
	{
		id: "aic-76571",
		aic: "33fc29fc-097b-576b-c9e6-c3352d9d3f15",
		title: "View of Cotopaxi",
		by: "Frederic Edwin Church"
	},
	{
		id: "aic-4758",
		aic: "400ce9e8-2f67-44e2-dd68-e6c98880d27f",
		title: "Stoke-by-Nayland",
		by: "John Constable"
	},
	{
		id: "aic-43145",
		aic: "2e7e28aa-a77b-c7f8-852b-708c1171f928",
		title: "View of Delphi with a Procession",
		by: "Claude Lorrain"
	},
	{
		id: "aic-120163",
		aic: "2b219d21-c128-ea2e-cb0b-69d2e9e98e5e",
		title: "Capture of the Tripoli by the Enterprise",
		by: "Thomas Birch"
	},
	{
		id: "aic-64715",
		aic: "a9546ba5-6191-4e04-e209-d22a10e7d0d7",
		title: "After a Summer Shower",
		by: "George Inness"
	},
	{
		id: "aic-68388",
		aic: "842d212c-c755-f372-d73f-7d0581051c46",
		title: "Catskill Mountains",
		by: "George Inness"
	},
	{
		id: "aic-14309",
		aic: "5888c23a-635f-396a-117b-2223032c0201",
		title: "Coast Scene, Bathers",
		by: "James McNeill Whistler"
	},
	{
		id: "aic-185185",
		aic: "28a7765b-fc38-1a56-87dd-cbcdb647fcdb",
		title: "Coming Squall (Nahant Beach with a Summer Shower)",
		by: "Thomas Doughty"
	},
	{
		id: "aic-100489",
		aic: "4c5abec2-d94f-9afa-b689-de4dc93791f2",
		title: "The Coast of Labrador",
		by: "William Bradford"
	},
	{
		id: "aic-84088",
		aic: "5f663d6c-0121-a8ca-e875-896d9857a3f3",
		title: "Violet and SilverThe Deep Sea",
		by: "James McNeill Whistler"
	},
	{
		id: "aic-121377",
		aic: "56a4af78-1d23-3e2a-6119-8aa47e0cf285",
		title: "Boats at Rest",
		by: "Arthur Wesley Dow"
	},
	{
		id: "aic-14624",
		aic: "4c364c64-2108-4e19-5fc5-1ab26ba924a7",
		title: "Stacks of Wheat (End of Day, Autumn)",
		by: "Claude Monet"
	},
	{
		id: "aic-71971",
		aic: "30491751-fb43-fc27-51fe-d068be7b6568",
		title: "Mist Rising at Sunset in the Catskills",
		by: "Sanford Robinson Gifford"
	},
	{
		id: "aic-152747",
		aic: "3192ae4d-ffca-fe91-af12-2ca681f43e13",
		title: "York Harbor, Coast of Maine",
		by: "Martin Johnson Heade"
	},
	{
		id: "aic-109228",
		aic: "50f98ea2-ea74-d991-b2fc-ddbc616283bd",
		title: "Near Newport",
		by: "John Frederick Kensett"
	},
	{
		id: "aic-97933",
		aic: "7a23ad22-2044-6d7d-6315-9b101dadc559",
		title: "Water Lily Pond",
		by: "Claude Monet"
	},
	{
		id: "aic-27163",
		aic: "42924282-d483-cd95-e676-52aee4bc4164",
		title: "Niagara Falls in Winter",
		by: "Jasper Francis Cropsey"
	},
	{
		id: "aic-14586",
		aic: "fa5aaa98-8095-07d6-3b7d-3dfccc518191",
		title: "The Poet's Garden",
		by: "Vincent van Gogh"
	},
	{
		id: "aic-81557",
		aic: "caf4fa39-e2e8-344a-542c-2d9a03ec9d4b",
		title: "Seascape",
		by: "Pierre-Auguste Renoir"
	},
	{
		id: "aic-4783",
		aic: "db94c894-a24c-c2e0-9db9-0506567a0152",
		title: "Poppy Field (Giverny)",
		by: "Claude Monet"
	},
	{
		id: "aic-20701",
		aic: "827d02ef-6765-9728-c07e-52ad22b73fd3",
		title: "Waterloo Bridge, Sunlight Effect",
		by: "Claude Monet"
	},
	{
		id: "aic-16544",
		aic: "e9179922-f68d-34c5-481d-abf49e046863",
		title: "Charing Cross Bridge, London",
		by: "Claude Monet"
	},
	{
		id: "aic-81546",
		aic: "ec1f6262-09c2-8f7e-baa9-9c0b267337ff",
		title: "The Petite Creuse River",
		by: "Claude Monet"
	},
	{
		id: "aic-109693",
		aic: "c7686c63-3aca-64b6-6710-02f34ccd0767",
		title: "The Banks of the River Durance at Saint Paul",
		by: "Paul Camille Guigou"
	},
	{
		id: "aic-16633",
		aic: "c4425cb6-d8b5-6390-603d-7f802406d05d",
		title: "The Seine at Port-Marly, Piles of Sand",
		by: "Alfred Sisley"
	},
	{
		id: "aic-238272",
		aic: "10429355-e9c3-c48d-1d2a-6fef025d140e",
		title: "River Landscape with a View of Naarden",
		by: "Salomon van Ruysdael"
	},
	{
		id: "aic-66144",
		aic: "0558d3c0-dd86-7d26-2e55-126c1470ca41",
		title: "Rocks at the Lighthouse, Biarritz",
		by: "Joaquin Sorolla y Bastida"
	},
	{
		id: "aic-86998",
		aic: "07d8dd31-d44b-85aa-ab09-ca51ee86f631",
		title: "Sandvika, Norway",
		by: "Claude Monet"
	},
	{
		id: "aic-16560",
		aic: "db36f74f-47d9-ad08-cdf9-b4b436e6d18c",
		title: "Stack of Wheat (Snow Effect, Overcast Day)",
		by: "Claude Monet"
	},
	{
		id: "aic-45838",
		aic: "d4e43d76-594b-ce65-c1a3-45c865624f70",
		title: "Snow at Louveciennes",
		by: "Camille Pissarro"
	},
	{
		id: "wm-alone-in-the-unspoilt-wilderness-unsplas",
		wm: "0/01/Alone_in_the_unspoilt_wilderness_%28Unsplash%29.jpg",
		title: "Alone in the unspoilt wilderness (Unsplash)",
		by: "David Marcu davidmarcu"
	},
	{
		id: "wm-komargorod-pond-2013-g3",
		wm: "5/5c/Komargorod_pond_2013_G3.jpg",
		title: "Komargorod pond 2013 G3",
		by: "George Chernilevsky"
	},
	{
		id: "wm-komargorod-pond-2013-g5",
		wm: "b/b6/Komargorod_pond_2013_G5.jpg",
		title: "Komargorod pond 2013 G5",
		by: "George Chernilevsky"
	},
	{
		id: "wm-mount-ida-chain-messara-plain-from-phais",
		wm: "6/6d/Mount_Ida_chain_Messara_plain_from_Phaistos_Crete_Greece.jpg",
		title: "Mount Ida chain Messara plain from Phaistos Crete Greece",
		by: "Jebulon"
	},
	{
		id: "wm-murlough-bay-48770060832",
		wm: "0/04/Murlough_bay_%2848770060832%29.jpg",
		title: "Murlough bay (48770060832)",
		by: "Salvatore Gerace"
	},
	{
		id: "wm-snowy-annapurna-range-panorama",
		wm: "8/8b/Snowy_Annapurna_Range_-_panorama.jpg",
		title: "Snowy Annapurna Range - panorama",
		by: "Ali Sabbagh"
	},
	{
		id: "wm-beech-and-ferns-in-gullmarsskogen",
		wm: "b/bb/Beech_and_ferns_in_Gullmarsskogen.jpg",
		title: "Beech and ferns in Gullmarsskogen",
		by: "W.carter"
	},
	{
		id: "wm-birchwood-slavnoe-2012-g1",
		wm: "a/a0/Birchwood_Slavnoe_2012_G1.jpg",
		title: "Birchwood Slavnoe 2012 G1",
		by: "George Chernilevsky"
	},
	{
		id: "wm-forest-road-slavne-2017-g8",
		wm: "7/75/Forest_road_Slavne_2017_G8.jpg",
		title: "Forest road Slavne 2017 G8",
		by: "George Chernilevsky"
	},
	{
		id: "wm-spruce-forest-at-holma",
		wm: "3/34/Spruce_forest_at_Holma.jpg",
		title: "Spruce forest at Holma",
		by: "W.carter"
	}
];
function tc(e, t = !1) {
	if (e.aic) return `https://www.artic.edu/iiif/2/${e.aic}/full/${t ? 3e3 : 1686},/0/default.jpg`;
	let n = e.wm.split("/").pop();
	return `https://upload.wikimedia.org/wikipedia/commons/thumb/${e.wm}/${t ? 3840 : 1920}px-${n}`;
}
var nc = () => ec.map((e) => $s + e.id), rc = (e) => e.startsWith("starter:") ? ec.find((t) => $s + t.id === e) : void 0, ic = "media-source://icloud", ac = "media-source://media_source/local/hearth", oc = (e) => e.startsWith("media-source://icloud/");
async function sc(e, t) {
	let n = await e.callWS?.({
		type: "media_source/browse_media",
		media_content_id: t
	});
	if (!Array.isArray(n?.children)) throw Error("Album unavailable");
	return n;
}
var cc = "/api/icloud/media_source/serve/";
function lc(e) {
	let t = new URL(e, location.origin);
	if (t.origin !== location.origin || !t.pathname.startsWith(cc)) throw Error("Invalid photo URL");
	return t;
}
async function uc(e, t) {
	let n = await e.fetchWithAuth?.(t);
	if (!n?.ok) throw Error("Photo unavailable");
	let r = await n.blob(), i = URL.createObjectURL(r);
	try {
		let e = new Image();
		return e.src = i, await e.decode(), {
			blob: r,
			url: i
		};
	} catch (e) {
		throw URL.revokeObjectURL(i), e;
	}
}
async function dc(e, t) {
	if (!t.thumbnail) throw Error("No thumbnail");
	let n = lc(t.thumbnail);
	return (await uc(e, n.pathname + n.search)).url;
}
async function fc(e, t, n = !1) {
	let r = await e.callWS?.({
		type: "media_source/resolve_media",
		media_content_id: t
	});
	if (!r?.url) throw Error("Photo unavailable");
	let i = lc(r.url), a = cc + "original/", o = i.pathname + i.search;
	if (!i.pathname.startsWith(a)) return uc(e, o);
	let s = i.pathname.replace(a, cc + "medium/");
	try {
		return await uc(e, n ? o : s);
	} catch {
		return uc(e, n ? s : o);
	}
}
// src/card/backdrop.ts
var pc = 36e5, mc = () => matchMedia("(prefers-reduced-motion: reduce)").matches, hc = class {
	host;
	ctx;
	layers = [];
	ids = [];
	folder = "";
	listedAt = 0;
	left = [];
	cur = null;
	on = !1;
	live = !1;
	timer;
	busy = !1;
	seq = 0;
	constructor(e, t) {
		this.host = e, this.ctx = t, e.addController(this);
	}
	hostConnected() {
		this.live = !0;
	}
	hostDisconnected() {
		this.live = !1, this.on = !1, clearInterval(this.timer), this.drop(Infinity), this.cur = null;
	}
	want(e) {
		e && this.folder && this.ctx().folder !== this.folder && (this.reset(), this.on && this.next()), e !== this.on && (this.on = e, clearInterval(this.timer), e && (this.layers.length || this.next(), this.timer = window.setInterval(() => {
			document.hidden || this.next();
		}, this.ctx().minutes * 6e4)));
	}
	async next() {
		let { hass: e, folder: t } = this.ctx();
		if (!this.busy && e?.callWS && t) {
			this.busy = !0;
			try {
				if (t !== this.folder || Date.now() - this.listedAt > pc) {
					let n = t === "starter" ? null : await e.callWS({
						type: "media_source/browse_media",
						media_content_id: t
					}).catch(() => null);
					if (t !== this.ctx().folder || oc(t) && !n) return;
					this.folder = t, this.listedAt = Date.now(), this.ids = t === "starter" ? nc() : Js(n);
				}
				for (let n = 0; n < 3; n++) {
					let n = this.want1;
					this.want1 = null;
					let r = n ? {
						id: n,
						left: this.left.filter((e) => e !== n)
					} : Ys(this.left, this.ids, this.cur);
					if (this.left = r.left, !r.id) return this.fadeOut();
					if (r.id === this.cur && this.layers.length) return;
					let i = await this.load(e, r.id);
					if (i) return !this.live || t !== this.ctx().folder ? URL.revokeObjectURL(i) : (this.cur = r.id, this.show(i));
				}
			} finally {
				this.busy = !1, this.live && this.on && t !== this.ctx().folder && this.next();
			}
		}
	}
	async added(e) {
		this.listedAt = 0, this.want1 = e[0] ?? null, this.on && await this.next();
	}
	want1 = null;
	async load(e, t) {
		try {
			let n = rc(t);
			if (oc(t)) return (await fc(e, t)).url;
			let r = n ? { url: tc(n) } : await e.callWS({
				type: "media_source/resolve_media",
				media_content_id: t
			});
			if (!r?.url) return null;
			let i = await fetch(r.url);
			if (!i.ok || !(i.headers.get("content-type") ?? "image/").startsWith("image/")) return null;
			let a = URL.createObjectURL(await i.blob()), o = new Image();
			o.src = a;
			try {
				await o.decode();
			} catch {
				return URL.revokeObjectURL(a), null;
			}
			return a;
		} catch {
			return null;
		}
	}
	show(e) {
		let t = ++this.seq;
		mc() ? (this.drop(t), this.layers = [...this.layers, {
			key: t,
			url: e,
			on: !0
		}], this.host.requestUpdate()) : (this.layers = [...this.layers, {
			key: t,
			url: e,
			on: !1
		}], this.host.requestUpdate(), this.host.updateComplete.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
			this.layers = this.layers.map((e) => e.key === t ? {
				...e,
				on: !0
			} : e), this.host.requestUpdate(), window.setTimeout(() => {
				this.drop(t), this.host.requestUpdate();
			}, 3100);
		}))));
	}
	fadeOut() {
		if (this.cur = null, !this.layers.length) return;
		let e = this.seq;
		mc() ? this.drop(e + 1) : (this.layers = this.layers.map((e) => ({
			...e,
			on: !1
		})), window.setTimeout(() => {
			this.drop(e + 1), this.host.requestUpdate();
		}, 3100)), this.host.requestUpdate();
	}
	drop(e) {
		for (let t of this.layers) t.key < e && URL.revokeObjectURL(t.url);
		this.layers = this.layers.filter((t) => t.key >= e);
	}
	reset() {
		this.drop(Infinity), this.host.requestUpdate(), this.cur = null, this.folder = "", this.listedAt = 0, this.ids = [], this.left = [];
	}
}, gc = 2560;
async function _c(e) {
	let t;
	try {
		t = await createImageBitmap(e, { imageOrientation: "from-image" });
	} catch {
		return null;
	}
	let n = Math.min(1, gc / Math.max(t.width, t.height)), [r, i] = [Math.round(t.width * n), Math.round(t.height * n)], a = document.createElement("canvas");
	return [a.width, a.height] = [r, i], a.getContext("2d").drawImage(t, 0, 0, r, i), t.close(), new Promise((e) => a.toBlob((t) => e(t), "image/jpeg", .85));
}
var vc = (e, t) => !!e?.fetchWithAuth && !!e.user?.is_admin && t.startsWith("media-source://media_source/");
async function yc(e, t) {
	return Js(await e.callWS?.({
		type: "media_source/browse_media",
		media_content_id: t
	}).catch(() => null));
}
async function bc(e, t, n, r) {
	let i = new FormData();
	i.append("media_content_id", t), i.append("file", n, r);
	try {
		let t = await e.fetchWithAuth("/api/media_source/local_source/upload", {
			method: "POST",
			body: i
		});
		return t.ok ? (await t.json()).media_content_id ?? null : null;
	} catch {
		return null;
	}
}
async function xc(e, t, n, r) {
	let i = Xs(await yc(e, t)), a = {
		ids: [],
		failed: 0
	};
	for (let o of n) {
		let n = o.type.startsWith("image/") || !o.type ? await _c(o) : null, s = Zs(o.name, i), c = n ? await bc(e, t, n, s) : null;
		c ? (i.add(s.toLowerCase()), a.ids.push(c)) : a.failed++, r?.(a.ids.length + a.failed);
	}
	return a;
}
var Sc = (e) => new Promise((t) => setTimeout(t, e));
async function Cc(e, t, n, r = 1500) {
	let i = Xs(await yc(e, t)), a = ec.filter((e) => !i.has(`${e.id}.jpg`)), o = {
		ids: [],
		failed: 0
	};
	for (let i of a) {
		let s = null;
		i.wm && r && await Sc(r);
		for (let n = 0; n < 2 && !s; n++) {
			n && await Sc(r && 5e3);
			try {
				let n = await fetch(tc(i, !0)), r = n.ok ? await _c(await n.blob()) : null;
				r && (s = await bc(e, t, r, `${i.id}.jpg`));
			} catch {}
		}
		s ? o.ids.push(s) : o.failed++, n?.(o.ids.length + o.failed, a.length);
	}
	return o;
}
async function wc(e, t) {
	return e.callWS({
		type: "media_source/local_source/remove",
		media_content_id: t
	}).then(() => !0).catch(() => !1);
}
// src/card/chrome.ts
var Tc = "hearth-bars", Ec = "hearth-bars-hidden";
function Dc() {
	try {
		return localStorage.getItem(Tc) === "hidden";
	} catch {
		return !1;
	}
}
function Oc(e) {
	try {
		e ? localStorage.setItem(Tc, "hidden") : localStorage.removeItem(Tc);
	} catch {}
}
function kc(e) {
	let t = [], n = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot;
	if (n) {
		t.push([n, ":host { --ha-sidebar-width: 0px !important; --ha-top-app-bar-width: 100% !important; } ha-sidebar { display: none !important; }"]);
		let e = n.querySelector("ha-drawer")?.shadowRoot;
		e && t.push([e, ".sidebar-shell { display: none !important; } .app-content { padding-inline-start: 0 !important; }"]);
	}
	let r = e;
	for (;;) {
		let e = r.getRootNode();
		if (!(e instanceof ShadowRoot)) break;
		if (e.host.tagName === "HUI-ROOT") {
			t.push([e, ".header { display: none !important; } hui-view-container { padding-top: var(--safe-area-inset-top, 0px) !important; }"]);
			break;
		}
		r = e.host;
	}
	return t;
}
var Ac = /* @__PURE__ */ new WeakMap();
function jc(e, t) {
	let n = kc(e);
	if (!t) for (let t of Ac.get(e) ?? []) t.getElementById(Ec)?.remove();
	Ac.set(e, t ? n.map(([e]) => e) : []);
	for (let [e, r] of n) {
		let n = e.getElementById(Ec);
		if (t && !n) {
			let t = document.createElement("style");
			t.id = Ec, t.textContent = r, e.appendChild(t);
		} else !t && n && n.remove();
	}
	return n.length > 0;
}
function Mc(e) {
	return kc(e).length > 0;
}
// src/version.ts
var Nc = "0.54.3";
// src/model/favs.ts
function Pc(e) {
	return (e?.children ?? []).find((e) => e.media_content_type === "favorites" || /^favou?rites$/i.test(e.title.trim())) ?? null;
}
function Fc(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) for (let e of r?.children ?? []) e.can_play && e.media_content_id && !n.has(e.media_content_id) && (n.add(e.media_content_id), t.push({
		id: e.media_content_id,
		name: e.title,
		kind: "other",
		type: e.media_content_type,
		...e.thumbnail ? { thumb: e.thumbnail } : {}
	}));
	return t;
}
var Ic = {
	"object.item.audioItem.audioBroadcast": "station",
	"object.container.album.musicAlbum": "queue",
	"object.container.playlistContainer": "queue",
	"object.item.audioItem.musicTrack": "queue"
};
function Lc(e) {
	let t = [];
	for (let n of e) for (let e of n.node?.children ?? []) e.media_content_type === "favorite_item_id" && e.media_content_id && t.push({
		id: e.media_content_id,
		name: e.title,
		kind: Ic[n.cls] ?? "other",
		...e.thumbnail ? { thumb: e.thumbnail } : {}
	});
	return t;
}
function Rc(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = [];
	for (let a of e) {
		if (n.has(a)) continue;
		n.add(a);
		let e = (t ?? []).filter((e) => e.name === a);
		e.length ? e.forEach((t, n) => {
			r.add(t.id), i.push({
				name: a,
				id: t.id,
				kind: t.kind,
				...t.thumb ? { thumb: t.thumb } : {},
				...e.length > 1 ? {
					shared: !0,
					nth: n + 1
				} : {}
			});
		}) : i.push({
			name: a,
			id: null,
			kind: null
		});
	}
	for (let e of t ?? []) {
		if (r.has(e.id)) continue;
		let n = (t ?? []).filter((t) => t.name === e.name);
		n.forEach((e, t) => {
			r.has(e.id) || (r.add(e.id), i.push({
				name: e.name,
				id: e.id,
				kind: e.kind,
				...e.thumb ? { thumb: e.thumb } : {},
				...e.type ? { type: e.type } : {},
				...n.length > 1 ? {
					shared: !0,
					nth: t + 1
				} : {}
			}));
		});
	}
	return i;
}
function zc(e, t) {
	return e === t || e.startsWith(`${t} \u2022 `);
}
function Bc(e, t, n, r, i = null) {
	if (r || !e || e.state !== "playing" && e.state !== "paused") return { how: "pause" };
	let a = e.state, o = B(e, "source");
	if (o && Na.has(o)) return {
		how: "input",
		source: o
	};
	let s = B(e, "media_channel");
	if (s) {
		if (a === "playing") {
			if (i && zc(s, i.name) && i.id) return {
				how: "replay",
				fav: i
			};
			let e = t.filter((e) => zc(s, e.name));
			if (e.length === 1 && !e[0].shared && (e[0].id || e[0].kind === null)) return {
				how: "replay",
				fav: {
					name: e[0].name,
					id: e[0].id
				}
			};
		}
		return {
			how: "restore",
			was: a
		};
	}
	let c = B(e, "media_playlist");
	return c && !t.some((e) => e.name === c) || (B(e, "media_content_id") ?? "").startsWith("x-sonos-vli:") || /^https?:/.test(B(e, "media_content_id") ?? "") ? { how: "pause" } : (B(e, "media_title") || B(e, "media_album_name")) && n.kind === "station" ? {
		how: "restore",
		was: a
	} : { how: "pause" };
}
var Vc = (e) => e?.state === "playing", Hc = (e) => e?.state === "paused" || e?.state === "idle";
function Uc(e, t, n) {
	let r = (t) => Vc(t[e]) && (n === null || ro(t[e]) !== n);
	return t.id ? {
		service: "play_media",
		data: {
			entity_id: e,
			media_content_id: t.id,
			media_content_type: t.type ?? "favorite_item_id"
		},
		done: r
	} : {
		service: "select_source",
		data: {
			entity_id: e,
			source: t.name
		},
		done: r
	};
}
function Wc(e) {
	return {
		domain: "sonos",
		service: "snapshot",
		data: {
			entity_id: e,
			with_group: !1
		},
		call: !0,
		done: () => !1
	};
}
function Gc(e, t, n) {
	switch (t.how) {
		case "input": return [{
			service: "select_source",
			data: {
				entity_id: e,
				source: t.source
			},
			done: (n) => B(n[e], "source") === t.source
		}];
		case "replay": return [{
			...Uc(e, t.fav, null),
			done: (n) => Vc(n[e]) && zc(B(n[e], "media_channel") ?? "", t.fav.name)
		}];
		case "restore": return [{
			domain: "sonos",
			service: "restore",
			data: {
				entity_id: e,
				with_group: !1
			},
			done: (r) => ro(r[e]) !== n && (t.was === "playing" ? Vc(r[e]) : Hc(r[e]))
		}];
		default: return [{
			service: "media_pause",
			data: { entity_id: e },
			done: (t) => Hc(t[e])
		}];
	}
}
function Kc(e) {
	if (!e || e.state !== "playing" && e.state !== "paused") return null;
	let t = (B(e, "media_channel") ?? "").split(" • ")[0], n = B(e, "media_playlist") ?? "";
	return [
		B(e, "source") ?? "",
		t,
		n,
		t || n ? "" : B(e, "media_album_name") ?? ""
	].join("|");
}
// src/model/queue.ts
function qc(e, t) {
	for (let n of ["hearth_dashboard", "hearth_queue"]) if (e?.services?.[n]?.[t]) return n;
	return null;
}
function Jc(e) {
	let t = e;
	if (!t || !Array.isArray(t.items)) return null;
	let n = (e) => typeof e == "string" ? e : "";
	return {
		items: t.items.map((e) => ({
			title: n(e.title),
			artist: n(e.artist),
			uri: n(e.uri),
			id: n(e.id)
		})),
		index: typeof t.index == "number" ? t.index : null
	};
}
function Yc(e, t, n) {
	let r = B(e, "media_title");
	if (!r) return -1;
	let i = n ?? 0, a = -1;
	return t.forEach((e, t) => {
		e.title === r && (a < 0 || Math.abs(t - i) < Math.abs(a - i)) && (a = t);
	}), a;
}
var Xc = /^(x-sonosapi-radio|x-sonosapi-stream|x-sonosapi-hls|x-rincon-mp3radio|x-sonos-vli|x-sonos-htastream|x-rincon-stream|aac|hls-radio|https?):/;
function Zc(e, t, n) {
	let r = e.states[n];
	if (!r || r.state !== "playing" && r.state !== "paused" || !Q(e, t, n) || B(r, "media_channel")) return !1;
	let i = B(r, "source");
	return i && Na.has(i) || Xc.test(B(r, "media_content_id") ?? "") ? !1 : (z(r, "queue_size") ?? 0) > 0 && z(r, "queue_position") !== null;
}
function Qc(e, t) {
	let n = e?.[t];
	return Array.isArray(n) ? n.map((e) => ({
		title: typeof e.media_title == "string" ? e.media_title : "",
		artist: typeof e.media_artist == "string" ? e.media_artist : "",
		uri: typeof e.media_content_id == "string" ? e.media_content_id : ""
	})) : null;
}
function $c(e, t) {
	let n = (z(e, "queue_position") ?? 0) - 1, r = B(e, "media_content_id"), i = B(e, "media_title"), a = (e) => !!t[e] && (!!r && t[e].uri === r || !r && !!i && t[e].title === i);
	if (a(n)) return n;
	let o = -1;
	return t.forEach((e, t) => {
		a(t) && (o < 0 || Math.abs(t - n) < Math.abs(o - n)) && (o = t);
	}), o;
}
function el(e, t, n) {
	let r = [...e], [i] = r.splice(t, 1);
	return i !== void 0 && r.splice(Math.max(0, Math.min(n, r.length)), 0, i), r;
}
function tl(e, t, n) {
	let r = -1;
	return e.forEach((e, i) => {
		e.uri === t && (r < 0 || Math.abs(i - n) < Math.abs(r - n)) && (r = i);
	}), r;
}
// src/model/ma.ts
var nl = "music_assistant", rl = [
	"artist",
	"album",
	"playlist",
	"track"
], il = {
	artist: "Artists",
	album: "Albums",
	playlist: "Playlists",
	track: "Songs"
}, al = {
	artist: "artists",
	album: "albums",
	playlist: "playlists",
	track: "tracks"
}, ol = "hearth_recent";
function sl(e) {
	for (let t of Object.values(e.entities ?? {})) {
		if (t?.platform !== "music_assistant" || !t.device_id) continue;
		let n = e.devices?.[t.device_id]?.config_entries?.[0];
		if (n) return n;
	}
	return null;
}
function cl(e, t) {
	let n = e.entities?.[t];
	if (n?.platform === "music_assistant") return t;
	let r = new Set((e.devices?.[n?.device_id ?? ""]?.identifiers ?? []).map((e) => e[1])), i = e.states[t]?.attributes.friendly_name, a = null;
	for (let [t, n] of Object.entries(e.entities ?? {})) {
		if (n?.platform !== "music_assistant" || !t.startsWith("media_player.")) continue;
		let o = e.devices?.[n.device_id ?? ""];
		if (r.size && o?.identifiers?.some((e) => e[0] === "music_assistant" && r.has(e[1]))) return t;
		!a && typeof i == "string" && e.states[t]?.attributes.friendly_name === i && (a = t);
	}
	return a;
}
function ll(e, t) {
	return e.states[t]?.attributes.media_playlist === "Music Assistant" ? cl(e, t) : null;
}
function ul(e) {
	if (e) return e.includes("mzstatic.com") ? e.replace(/\/\d+x\d+[a-zA-Z]*(\.[A-Za-z0-9-]+)*\.(jpg|png|webp)/, "/160x160bb.jpg") : e.includes("/imageproxy/") ? e.replace(/([?&])size=\d+/, "$1size=160") : e;
}
function dl(e, t) {
	let n = (t ?? []).filter((e) => e?.uri && e.name), r = (e) => e.uri.startsWith("library://"), i = /* @__PURE__ */ new Set(), a = [];
	for (let t of [...n.filter(r), ...n.filter((e) => !r(e))]) {
		let n = e === "artist" || e === "playlist" ? "" : (t.artists ?? []).map((e) => e.name).filter(Boolean).join(", "), r = [
			t.name.toLowerCase(),
			n.toLowerCase(),
			(t.version ?? "").toLowerCase()
		].join("|");
		if (i.has(r)) continue;
		i.add(r);
		let o = ul(t.image);
		a.push({
			name: t.name,
			id: t.uri,
			kind: null,
			ma: {
				type: e,
				by: n
			},
			...o ? { thumb: o } : {}
		});
	}
	return a;
}
function fl(e) {
	let t = e && typeof e == "object" ? e : {};
	return rl.map((e) => ({
		kind: e,
		items: dl(e, Array.isArray(t[al[e]]) ? t[al[e]] : [])
	})).filter((e) => e.items.length);
}
function pl(e, t, n, r, i) {
	let a = e.map(() => 0), o = (e) => e.reduce((e, t) => e + (t ? r + i + t * (n + i) : 0), 0) - (e.some((e) => e) ? i : 0);
	for (let n = 0; n < e.length; n++) if (e[n] && (a[n] = 1, o(a) > t)) return a[n] = 0, a;
	for (let n = !0; n;) {
		n = !1;
		for (let r = 0; r < e.length; r++) if (!(!a[r] || a[r] >= e[r])) {
			if (a[r]++, o(a) > t) return a[r]--, a;
			n = !0;
		}
	}
	return a;
}
function ml(e) {
	return !e.ma || !e.id ? null : {
		name: e.name,
		uri: e.id,
		type: e.ma.type,
		by: e.ma.by,
		...e.thumb ? { thumb: e.thumb } : {},
		...e.ma.from ? { from: e.ma.from } : {}
	};
}
function hl(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (!n || typeof n.name != "string" || typeof n.uri != "string" || !rl.includes(n.type)) continue;
		let e = n.from && typeof n.from.uri == "string" && rl.includes(n.from.type) ? { from: {
			uri: n.from.uri,
			type: n.from.type
		} } : {};
		t.push({
			name: n.name,
			id: n.uri,
			kind: null,
			ma: {
				type: n.type,
				by: typeof n.by == "string" ? n.by : "",
				...e
			},
			...typeof n.thumb == "string" ? { thumb: n.thumb } : {}
		});
	}
	return t.slice(0, 12);
}
function gl(e, t) {
	return !t.ma || !t.id ? e : [t, ...e.filter((e) => e.id !== t.id)].slice(0, 12);
}
function _l(e, t, n, r) {
	if (!r) return e;
	let i = {
		name: "Search",
		id: null,
		kind: null,
		cell: "search"
	}, a = {
		name: "",
		id: null,
		kind: null,
		cell: "pad"
	}, o = n > 1 ? t.slice(0, n - 1) : [], s = o.length && e.length ? n - 1 - o.length : 0;
	return [
		i,
		...o,
		...Array.from({ length: Math.max(0, s) }, () => a),
		...e
	];
}
function vl(e, t, n, r) {
	let i = r?.state === "playing" ? ro(r) : null;
	return {
		domain: nl,
		service: "play_media",
		data: n.ma.from ? {
			entity_id: e,
			media_id: n.ma.from.uri,
			media_type: n.ma.from.type,
			enqueue: "replace",
			radio_mode: !1,
			start_item: n.id
		} : {
			entity_id: e,
			media_id: n.id,
			media_type: n.ma.type,
			enqueue: "replace",
			radio_mode: !1
		},
		done: (e) => e[t]?.state === "playing" && (i === null || ro(e[t]) !== i)
	};
}
var yl = "hearth_searches";
function bl(e) {
	return [
		e.who?.name ?? "",
		e.kind ? il[e.kind] : "",
		e.q.trim()
	].filter(Boolean).join(", ");
}
function xl(e, t) {
	let n = bl(t);
	return n ? [{
		q: t.q.trim(),
		...t.who ? { who: t.who } : {},
		...t.kind ? { kind: t.kind } : {}
	}, ...e.filter((e) => bl(e) !== n)].slice(0, 12) : e;
}
function Sl(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (!n || typeof n.q != "string") continue;
		let e = n.who, r = e && typeof e.name == "string" && typeof e.uri == "string" && rl.includes(e.type) ? {
			name: e.name,
			type: e.type,
			uri: e.uri,
			by: typeof e.by == "string" ? e.by : ""
		} : void 0, i = n.kind && rl.includes(n.kind) ? n.kind : void 0, a = {
			q: n.q,
			...r ? { who: r } : {},
			...i ? { kind: i } : {}
		};
		bl(a) && t.push(a);
	}
	return t.slice(0, 12);
}
function Cl(e) {
	let t = e.ma?.type;
	return !e.id || !t || t === "track" || e.ma?.from ? null : {
		name: e.name,
		type: t,
		uri: e.id,
		by: e.ma.by
	};
}
function wl(e, t) {
	if (t && e.toLowerCase().startsWith(`${t.toLowerCase()} - `)) return {
		name: e.slice(t.length + 3),
		by: t
	};
	let n = e.indexOf(" - ");
	return n > 0 ? {
		name: e.slice(n + 3),
		by: e.slice(0, n)
	} : {
		name: e,
		by: t
	};
}
function Tl(e, t, n) {
	let r = e.name.toLowerCase(), i = (e) => (e.ma?.by ?? "").toLowerCase().split(", ").includes(r), a = fl(n), o = (e) => a.find((t) => t.kind === e)?.items ?? [], s = /* @__PURE__ */ new Set(), c = [];
	for (let n of t ?? []) {
		if (!n.media_content_id || !n.title) continue;
		let t = wl(n.title, e.name), r = ul(n.thumbnail);
		s.add(t.name.toLowerCase()), c.push({
			name: t.name,
			id: n.media_content_id,
			kind: null,
			ma: {
				type: "album",
				by: e.name
			},
			...r ? { thumb: r } : {}
		});
	}
	for (let e of o("album").filter(i)) s.has(e.name.toLowerCase()) || (s.add(e.name.toLowerCase()), c.push(e));
	return [
		{
			kind: "album",
			items: c
		},
		{
			kind: "playlist",
			items: o("playlist").filter((e) => e.name.toLowerCase().includes(r))
		},
		{
			kind: "track",
			items: o("track").filter(i)
		}
	].filter((e) => e.items.length);
}
function El(e, t) {
	let n = [];
	for (let r of t ?? []) {
		if (!r.media_content_id || !r.title) continue;
		let t = wl(r.title, e.type === "album" ? e.by : ""), i = ul(r.thumbnail);
		n.push({
			name: t.name,
			id: r.media_content_id,
			kind: null,
			ma: {
				type: "track",
				by: t.by,
				from: {
					uri: e.uri,
					type: e.type
				}
			},
			...i ? { thumb: i } : {}
		});
	}
	return n.length ? [{
		kind: "track",
		items: n
	}] : [];
}
function Dl(e, t, n) {
	let r = n.trim().toLowerCase();
	return e.filter((e) => !t || e.kind === t).map((e) => ({
		kind: e.kind,
		items: r ? e.items.filter((e) => e.name.toLowerCase().includes(r) || (e.ma?.by ?? "").toLowerCase().includes(r)) : e.items
	})).filter((e) => e.items.length);
}
var Ol = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
function kl(e) {
	return /^(single|ep)$/i.test((e.version ?? "").trim()) || / - (single|ep)$/i.test(e.name ?? "");
}
function Al(e, t) {
	return dl(e, (t ?? []).filter((t) => t?.name && !(e === "album" && kl(t))));
}
function jl(e) {
	return e.trim().replace(/^(the|a|an)\s+/i, "").toLowerCase();
}
function Ml(e) {
	let t = jl(e).charAt(0).toUpperCase();
	return t >= "A" && t <= "Z" ? t : "#";
}
function Nl(e) {
	let t = (e) => Ml(e.name) === "#" ? 0 : 1;
	return [...e].sort((e, n) => t(e) - t(n) || jl(e.name).localeCompare(jl(n.name), void 0, {
		numeric: !0,
		sensitivity: "base"
	}));
}
function Pl(e) {
	let t = {};
	e.forEach((e, n) => {
		let r = Ml(e.name);
		t[r] === void 0 && (t[r] = n);
	});
	let n = {}, r = e.length;
	for (let e = Ol.length - 1; e >= 0; e--) {
		let i = Ol[e];
		t[i] !== void 0 && (r = t[i]), n[i] = r;
	}
	return n;
}
// src/model/sleep.ts
var Fl = [
	15,
	30,
	45,
	60,
	120
];
function Il(e, t) {
	if (e === void 0) return null;
	let n = e - t;
	return n > 0 ? Math.ceil(n / 6e4) : null;
}
function Ll(e) {
	return e <= 60 ? String(e) : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
}
function Rl(e) {
	return e < 60 ? `${e} minutes` : e === 60 ? "1 hour" : e % 60 ? `${Ll(e)} hours` : `${e / 60} hours`;
}
function zl(e, t) {
	let n = e?.left, r = {};
	if (!n || typeof n != "object") return r;
	for (let [e, i] of Object.entries(n)) i === null ? r[e] = null : typeof i == "number" && Number.isFinite(i) && (r[e] = i > 0 ? t + i * 1e3 : null);
	return r;
}
function Bl(e, t) {
	let n = {};
	try {
		let r = JSON.parse(e ?? "null");
		if (r && typeof r == "object") for (let [e, i] of Object.entries(r)) typeof i == "number" && i > t && (n[e] = i);
	} catch {}
	return n;
}
// src/vendor/power-measure/math/units.ts
var Vl = 36e8;
function Hl(e) {
	return e == null ? "" : e.trim().split("³").join("3");
}
var Ul = {
	W: 1,
	kW: 1e3,
	MW: 1e6
};
function Wl(e) {
	if (e == null) return null;
	let t = Ul[e.trim()];
	return t === void 0 ? null : t;
}
var Gl = {
	s: 1e3,
	min: 6e4,
	h: 36e5,
	d: 864e5
}, Kl = /* @__PURE__ */ new Set([
	"L",
	"mL",
	"m3",
	"ft3",
	"gal",
	"kg",
	"g"
]), ql = /* @__PURE__ */ new Set(["kg", "g"]);
function Jl(e, t) {
	let n = e.trim(), r = n.lastIndexOf("/");
	if (r <= 0) return null;
	let i = n.slice(0, r).trim(), a = Gl[n.slice(r + 1).trim()];
	return a === void 0 || i === "" || t && !Kl.has(Hl(i)) ? null : {
		qty: i,
		ms: a
	};
}
var Yl = {
	Wh: .001,
	kWh: 1,
	MWh: 1e3
};
function Xl(e, t) {
	let n = Wl(e);
	if (n !== null) return {
		kind: "rate",
		unit: "W",
		factor: n,
		qtyUnit: "kWh",
		unitMsPerQty: Vl,
		isEnergy: !0,
		qtyLabel: "Energy"
	};
	let r = Jl(e, t);
	if (!r) return null;
	let i = Hl(r.qty);
	return {
		kind: "rate",
		unit: e.trim(),
		factor: 1,
		qtyUnit: r.qty,
		unitMsPerQty: r.ms,
		isEnergy: !1,
		qtyLabel: ql.has(i) ? "Mass" : Kl.has(i) ? "Volume" : "Total"
	};
}
function Zl(e) {
	let t = e.trim(), n = Yl[t];
	return n === void 0 ? {
		kind: "counter",
		unit: t,
		factor: 1,
		qtyUnit: t,
		unitMsPerQty: null,
		isEnergy: !1,
		qtyLabel: "Increase"
	} : {
		kind: "counter",
		unit: "kWh",
		factor: n,
		qtyUnit: "kWh",
		unitMsPerQty: null,
		isEnergy: !0,
		qtyLabel: "Energy"
	};
}
function Ql(e) {
	return {
		kind: "level",
		unit: e.trim(),
		factor: 1,
		qtyUnit: null,
		unitMsPerQty: null,
		isEnergy: !1,
		qtyLabel: ""
	};
}
function $l(e) {
	let t = e.unit ?? "", n = e.kind === "rate" || e.kind === "level" || e.kind === "counter" ? e.kind : null;
	return n === "level" ? Ql(t) : n === "counter" ? Zl(t) : n === "rate" ? Xl(t, !1) : e.stateClass === "total" || e.stateClass === "total_increasing" ? Zl(t) : Xl(t, !0) ?? Ql(t);
}
$l({ unit: "W" });
// src/vendor/power-measure/math/tou.ts
var eu = (e) => String(e).padStart(2, "0");
function tu(e, t) {
	let n = new Date(e + t);
	return {
		dateKey: `${n.getUTCFullYear()}-${eu(n.getUTCMonth() + 1)}-${eu(n.getUTCDate())}`,
		weekday: n.getUTCDay(),
		month: n.getUTCMonth() + 1,
		msOfDay: ((n.getUTCHours() * 60 + n.getUTCMinutes()) * 60 + n.getUTCSeconds()) * 1e3 + n.getUTCMilliseconds()
	};
}
function nu(e, t) {
	if (e.holidays.has(t.dateKey)) return e.holidayTier;
	let n = t.msOfDay / 6e4;
	for (let r of e.periods) if (r.days.has(t.weekday) && (!r.months || r.months.has(t.month)) && n >= r.fromMin && n < r.toMin) return r.tier;
	return e.defaultTier;
}
function ru(e) {
	let t = /* @__PURE__ */ new Set([0, 1440]);
	for (let n of e.periods) t.add(n.fromMin), t.add(n.toMin);
	return [...t].sort((e, t) => e - t);
}
function iu(e, t, n) {
	return nu(e, tu(t, n(t)));
}
function au(e, t, n, r) {
	let i = e, a = t;
	for (; a - i > 1;) {
		let e = Math.floor((i + a) / 2);
		r(e) === n ? i = e : a = e;
	}
	return a;
}
function ou(e, t, n) {
	let r = [], i = ru(t), a = e.startMs, o = 0;
	for (; a < e.endMs && o++ < 2e5;) {
		let o = n(a), s = tu(a, o), c = nu(t, s), l = i.find((e) => e * 6e4 > s.msOfDay) ?? 1440, u = a + (l * 6e4 - s.msOfDay);
		u > e.endMs && (u = e.endMs), n(u) !== o && (u = au(a, u, o, n)), u > a || (u = a + 1);
		let d = r[r.length - 1];
		d && d.tier === c && d.endMs === a ? d.endMs = u : r.push({
			tier: c,
			startMs: a,
			endMs: u
		}), a = u;
	}
	return r;
}
// src/vendor/power-measure/ui/format.ts
function su(e, t) {
	let n = lu(e, t);
	return Date.UTC(n.year, n.month - 1, n.day, n.hour, n.minute, n.second) - Math.floor(e / 1e3) * 1e3;
}
var cu = /* @__PURE__ */ new Map();
function lu(e, t) {
	let n = t ?? "", r = cu.get(n);
	r || (r = new Intl.DateTimeFormat("en-US", {
		...t ? { timeZone: t } : {},
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric"
	}), cu.set(n, r));
	let i = {};
	for (let t of r.formatToParts(new Date(e))) t.type !== "literal" && (i[t.type] = Number(t.value));
	return {
		year: i.year,
		month: i.month,
		day: i.day,
		hour: i.hour === 24 ? 0 : i.hour,
		minute: i.minute,
		second: i.second
	};
}
function uu(e, t, n) {
	return new Intl.DateTimeFormat(n, {
		...t ? { timeZone: t } : {},
		hour: "numeric"
	}).format(new Date(e));
}
function du(e, t, n) {
	return new Intl.DateTimeFormat(n, {
		...t ? { timeZone: t } : {},
		hour: "numeric",
		minute: "2-digit"
	}).format(new Date(e));
}
function fu(e, t, n) {
	return new Intl.DateTimeFormat(n, {
		...t ? { timeZone: t } : {},
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit"
	}).format(new Date(e));
}
// src/vendor/power-measure/chart/scales.ts
function pu(e, t) {
	if (!(e > 0)) return 1;
	let n = e / Math.max(1, t), r = 10 ** Math.floor(Math.log10(n)), i = n / r;
	return (i <= 1 ? 1 : i <= 2 ? 2 : i <= 5 ? 5 : 10) * r;
}
function mu(e, t = 5, n = !0) {
	let r = Infinity, i = -Infinity;
	for (let t of e) t < r && (r = t), t > i && (i = t);
	if (!Number.isFinite(r) || !Number.isFinite(i)) return {
		min: 0,
		max: 1,
		ticks: [0, 1]
	};
	if (n) r > 0 && (r = 0), i < 0 && (i = 0);
	else if (i > r) {
		let e = (i - r) * .08;
		r = r >= 0 && r - e < 0 ? 0 : r - e, i = i <= 0 && i + e > 0 ? 0 : i + e;
	}
	i === r && (i = r + 1);
	let a = pu(i - r, t), o = Math.floor(r / a) * a, s = Math.ceil(i / a) * a, c = [];
	for (let e = o; e <= s + a / 2; e += a) c.push(Math.round(e / a) * a);
	return {
		min: o,
		max: s,
		ticks: c
	};
}
var hu = 6e4, gu = 60 * hu, _u = 24 * gu, vu = [
	hu,
	2 * hu,
	5 * hu,
	10 * hu,
	15 * hu,
	30 * hu,
	gu,
	2 * gu,
	3 * gu,
	6 * gu,
	12 * gu,
	_u,
	2 * _u,
	7 * _u
];
function yu(e, t, n = 6, r = 4) {
	let i = e.endMs - e.startMs;
	if (!(i > 0)) return [];
	let a = i / Math.max(1, n), o = vu.findIndex((e) => e >= a);
	o < 0 && (o = vu.length - 1);
	let s = (n) => {
		let r = Math.ceil((e.startMs + t) / n) * n - t, i = [];
		for (let t = r; t <= e.endMs; t += n) i.push(t);
		return i;
	}, c = s(vu[o]);
	for (; c.length < r && o > 0;) c = s(vu[--o]);
	return c;
}
function bu(e, t, n) {
	if (n <= 0 || e.length <= n * 4) return e.slice();
	let r = t.endMs - t.startMs, i = [], a = -1, o = null, s = null, c = null, l = null, u = () => {
		if (!o || !l) return;
		let e = [
			o,
			s,
			c,
			l
		].filter((e) => e !== null), t = [...new Set(e)].sort((e, t) => e.t - t.t);
		i.push(...t);
	};
	for (let d of e) {
		if (d.v === null) {
			u(), o = s = c = l = null, a = -1, i.push(d);
			continue;
		}
		let e = Math.floor((d.t - t.startMs) / r * n);
		e === a ? (l = d, s && d.v < s.v && (s = d), c && d.v > c.v && (c = d)) : (u(), a = e, o = s = c = l = d);
	}
	return u(), i;
}
function xu(e, t) {
	if (e.length === 0) return null;
	let n = 0, r = e.length - 1;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i].t < t ? n = i + 1 : r = i;
	}
	let i = n > 0 ? n - 1 : n;
	return Math.abs(e[i].t - t) <= Math.abs(e[n].t - t) ? i : n;
}
var Su = 12e4;
function Cu(e, t, n) {
	let r = Math.min(Math.max(e, t.left), t.left + t.width), i = t.width > 0 ? (r - t.left) / t.width : 0;
	return Math.round(n.startMs + i * (n.endMs - n.startMs));
}
function wu(e, t, n) {
	let r = n.endMs - n.startMs;
	return t.left + (e - n.startMs) / r * t.width;
}
function Tu(e, t) {
	let n = Math.round(e), r = Math.round(t);
	return !Number.isFinite(n) || !Number.isFinite(r) || n === r ? null : n < r ? {
		startMs: n,
		endMs: r
	} : {
		startMs: r,
		endMs: n
	};
}
function Eu(e, t, n, r, i = 5) {
	return Math.abs(t - e) < i ? null : Tu(Cu(e, n, r), Cu(t, n, r));
}
function Du(e, t) {
	let n = Math.max(e.startMs, t.startMs), r = Math.min(e.endMs, t.endMs);
	return n < r ? {
		startMs: n,
		endMs: r
	} : null;
}
function Ou(e, t, n) {
	return t === "touch" || n === 0 ? e : n === 2 ? e === "zoom" ? "measure" : "zoom" : n === 1 ? "pan" : null;
}
var ku = { kind: "idle" };
function Au(e, t, n = "measure", r = !1) {
	return {
		kind: "dragging",
		pointerId: e,
		originX: t,
		latestX: t,
		intent: n,
		add: r
	};
}
function ju(e, t) {
	return {
		kind: "panning",
		pointerId: e,
		originX: t,
		latestX: t
	};
}
function Mu(e, t, n, r, i = 8) {
	let a = (e) => e >= r.startMs && e <= r.endMs, o = null, s = Infinity;
	return t.forEach((t, i) => {
		let c = a(t.startMs) ? Math.abs(e - wu(t.startMs, n, r)) : Infinity, l = a(t.endMs) ? Math.abs(e - wu(t.endMs, n, r)) : Infinity, u = Math.min(c, l);
		u < s && (s = u, o = {
			index: i,
			edge: c <= l ? "start" : "end"
		});
	}), s <= i ? o : null;
}
var Nu = {
	w: 30,
	h: 14,
	top: 6
};
function Pu(e, t, n, r) {
	if (!e || e.startMs < n.startMs || e.endMs > n.endMs) return null;
	let i = wu(e.startMs, t, n), a = wu(e.endMs, t, n);
	return a - i < Nu.w + 20 ? null : {
		x: (i + a) / 2 - Nu.w / 2,
		y: r + Nu.top,
		w: Nu.w,
		h: Nu.h
	};
}
function Fu(e, t, n, r = 4) {
	return n !== null && e >= n.x - r && e <= n.x + n.w + r && t >= n.y - r && t <= n.y + n.h + r;
}
function Iu(e, t, n, r) {
	let i = e.endMs - e.startMs;
	if (i >= r.endMs - r.startMs) return e;
	let a = Math.round(t * (r.endMs - r.startMs) / n.width), o = e.startMs + a;
	return o < r.startMs && (o = r.startMs), o + i > r.endMs && (o = r.endMs - i), {
		startMs: o,
		endMs: o + i
	};
}
function Lu(e, t, n, r = 0) {
	return {
		kind: "moving",
		pointerId: e,
		index: r,
		sel: t,
		originX: n,
		latestX: n
	};
}
function Ru(e, t, n, r, i = 0) {
	return {
		kind: "resizing",
		pointerId: e,
		index: i,
		edge: t,
		fixedMs: t === "start" ? n.endMs : n.startMs,
		originX: r,
		latestX: r
	};
}
function zu(e, t, n) {
	return e.kind === "idle" || e.pointerId !== t ? e : {
		...e,
		latestX: n
	};
}
var Bu = {
	selection: null,
	kind: "none",
	index: 0,
	add: !1,
	panMs: 0
};
function Vu(e, t, n, r, i) {
	if (e.kind === "idle" || e.pointerId !== t) return {
		gesture: e,
		...Bu
	};
	if (e.kind === "moving") return Math.abs(n - e.originX) < 2 ? {
		gesture: ku,
		...Bu
	} : {
		gesture: ku,
		...Bu,
		kind: "edit",
		index: e.index,
		selection: Iu(e.sel, n - e.originX, r, i)
	};
	if (e.kind === "resizing") {
		if (Math.abs(n - e.originX) < 2) return {
			gesture: ku,
			...Bu
		};
		let t = Tu(e.fixedMs, Cu(n, r, i));
		return {
			gesture: ku,
			...Bu,
			kind: t ? "edit" : "none",
			index: e.index,
			selection: t
		};
	}
	if (e.kind === "panning") return {
		gesture: ku,
		...Bu,
		kind: "pan",
		panMs: Ju(n - e.originX, r, i)
	};
	let a = Eu(e.originX, n, r, i);
	return a ? {
		gesture: ku,
		...Bu,
		kind: e.intent === "zoom" ? "zoom" : "new",
		add: e.add,
		selection: a
	} : {
		gesture: ku,
		...Bu,
		kind: e.intent === "zoom" ? "back" : "none"
	};
}
function Hu(e, t) {
	return e.kind === "idle" || t !== void 0 && e.pointerId !== t ? e : ku;
}
function Uu(e, t, n) {
	return e.kind === "moving" ? Iu(e.sel, e.latestX - e.originX, t, n) : e.kind === "resizing" ? Tu(e.fixedMs, Cu(e.latestX, t, n)) : e.kind !== "dragging" || Math.abs(e.latestX - e.originX) < 1 ? null : Tu(Cu(e.originX, t, n), Cu(e.latestX, t, n));
}
function Wu(e) {
	let t = e.filter((e) => Number.isFinite(e.startMs) && Number.isFinite(e.endMs) && e.startMs < e.endMs).map((e) => ({
		startMs: e.startMs,
		endMs: e.endMs
	})).sort((e, t) => e.startMs - t.startMs || e.endMs - t.endMs), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t && e.startMs <= t.endMs ? t.endMs = Math.max(t.endMs, e.endMs) : n.push(e);
	}
	return n;
}
function Gu(e, t) {
	return t.selection ? t.kind === "new" ? t.add ? Wu([...e, t.selection]) : [t.selection] : t.kind === "edit" ? Wu(e.map((e, n) => n === t.index ? t.selection : e)) : [...e] : [...e];
}
function Ku(e, t) {
	return e.filter((e, n) => n !== t);
}
function qu(e, t, n, r) {
	if (t.kind === "resizing" || t.kind === "moving") {
		let i = Uu(t, n, r);
		return i ? e.map((e, n) => n === t.index ? i : e) : [...e];
	}
	return [...e];
}
function Ju(e, t, n) {
	return t.width > 0 && Math.round(-e * (n.endMs - n.startMs) / t.width) || 0;
}
function Yu(e, t, n) {
	let r = e.endMs - e.startMs;
	if (r >= n.endMs - n.startMs) return { ...n };
	let i = e.startMs + t;
	return i < n.startMs && (i = n.startMs), i + r > n.endMs && (i = n.endMs - r), {
		startMs: i,
		endMs: i + r
	};
}
function Xu(e, t, n, r) {
	let i = t.endMs - t.startMs, a = e.endMs - e.startMs, o = Math.min(i, Math.max(Su, a * r));
	if (o >= i) return { ...t };
	let s = a > 0 ? Math.min(1, Math.max(0, (n - e.startMs) / a)) : .5, c = Math.round(n - s * o);
	return Yu({
		startMs: c,
		endMs: c + Math.round(o)
	}, 0, t);
}
// src/vendor/power-measure/chart/history-chart.ts
var Zu = {
	w: 34,
	h: 16,
	top: 4
}, Qu = {
	left: 54,
	right: 14,
	top: 26,
	bottom: 28
}, $u = 56, ed = class extends Le {
	static properties = {
		series: { attribute: !1 },
		view: { attribute: !1 },
		selections: { attribute: !1 },
		bounds: { attribute: !1 },
		addArmed: { type: Boolean },
		mode: { type: String },
		tou: { attribute: !1 },
		touZone: { attribute: !1 },
		timeZone: { attribute: !1 },
		locale: { attribute: !1 },
		strokeWidth: { type: Number },
		fixedHeight: { attribute: !1 },
		compact: { type: Boolean },
		holdMs: { attribute: !1 },
		timeLabels: { attribute: !1 },
		now: { attribute: !1 },
		_width: { state: !0 },
		_gesture: { state: !0 },
		_hover: { state: !0 },
		_hoverEdge: { state: !0 },
		_hoverMove: { state: !0 },
		_hoverTab: { state: !0 }
	};
	_held = null;
	_observer = null;
	_raf = 0;
	constructor() {
		super(), this.series = [], this.view = null, this.selections = [], this.bounds = null, this.addArmed = !1, this.mode = "measure", this.tou = null, this.touZone = void 0, this.timeZone = void 0, this.locale = void 0, this.strokeWidth = 2, this.fixedHeight = null, this.compact = !1, this.holdMs = null, this.timeLabels = !0, this.now = null, this._width = 600, this._gesture = ku, this._hover = null, this._hoverEdge = null, this._hoverMove = !1, this._hoverTab = -1;
	}
	connectedCallback() {
		super.connectedCallback(), this._observer = new ResizeObserver((e) => {
			let t = Math.floor(e[0]?.contentRect.width ?? 0);
			cancelAnimationFrame(this._raf), this._raf = requestAnimationFrame(() => {
				t > 0 && t !== this._width && (this._width = t);
			});
		}), this._observer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._observer?.disconnect(), this._observer = null, cancelAnimationFrame(this._raf), this._gesture = ku;
	}
	willUpdate(e) {
		(e.has("mode") || e.has("view")) && this._gesture.kind !== "idle" && (this._gesture = ku), e.has("selections") && (this._hoverTab = -1), e.has("mode") && this.mode !== "measure" && (this._hoverEdge = null, this._hoverMove = !1, this._hoverTab = -1);
	}
	updated(e) {
		if (super.updated(e), !e.has("_hover")) return;
		let t = this._shownView ?? this.view, n = this._hover && t ? Cu(this._hover.x, this._geom, t) : null;
		this.dispatchEvent(new CustomEvent("hover-time", {
			detail: { timeMs: n },
			bubbles: !0,
			composed: !0
		}));
	}
	get _mTop() {
		return this.compact ? 8 : Qu.top;
	}
	get _mBottom() {
		return this.compact ? 22 : Qu.bottom;
	}
	get _height() {
		return this.fixedHeight ?? (this._width < 480 ? 210 : 270);
	}
	get _geom() {
		let e = this.series.some((e) => e.axis === 1) ? $u : Qu.right;
		return {
			left: Qu.left,
			width: Math.max(10, this._width - Qu.left - e)
		};
	}
	_localX(e) {
		let t = e.currentTarget.ownerSVGElement?.getBoundingClientRect(), n = t && t.width > 0 ? this._width / t.width : 1;
		return (e.clientX - (t?.left ?? 0)) * n;
	}
	_localY(e) {
		let t = e.currentTarget.ownerSVGElement?.getBoundingClientRect(), n = t && t.height > 0 ? this._height / t.height : 1;
		return (e.clientY - (t?.top ?? 0)) * n;
	}
	get _shownView() {
		let e = this.view;
		if (!e) return null;
		let t = this._gesture;
		return t.kind === "panning" && this.bounds ? Yu(e, Ju(t.latestX - t.originX, this._geom, e), this.bounds) : e;
	}
	get _editable() {
		return this.mode === "measure" && !!this.view;
	}
	_handles() {
		let e = this._shownView;
		return !this._editable || !e ? [] : this.selections.map((t) => Pu(t, this._geom, e, this._mTop));
	}
	_tabRect(e, t) {
		let n = Du(e, t);
		if (!n) return null;
		let r = wu(n.startMs, this._geom, t), i = {
			x: Math.max(this._geom.left + 2, r + 3),
			y: this._mTop + Zu.top,
			w: Zu.w,
			h: Zu.h
		};
		return {
			box: i,
			close: {
				x: i.x + Zu.w - 17,
				y: i.y,
				w: 17,
				h: Zu.h
			}
		};
	}
	_hitTab(e, t) {
		let n = this._shownView;
		if (!this._editable || !n || this.selections.length < 2) return -1;
		for (let r = 0; r < this.selections.length; r++) {
			let i = this._tabRect(this.selections[r], n);
			if (i && Fu(e, t, i.box, 2)) return r;
		}
		return -1;
	}
	_edgeAt(e, t) {
		let n = this._shownView;
		return !this._editable || !n ? null : Mu(e, this.selections, this._geom, n, t ? 14 : 8);
	}
	_emitRanges(e) {
		this.dispatchEvent(new CustomEvent("ranges-changed", {
			detail: { ranges: e },
			bubbles: !0,
			composed: !0
		}));
	}
	_emitView(e) {
		this.dispatchEvent(new CustomEvent("view-changed", {
			detail: { view: e },
			bubbles: !0,
			composed: !0
		}));
	}
	_onPointerDown(e) {
		if (!this.view) return;
		let t = Ou(this.mode, e.pointerType, e.button);
		if (t === null) return;
		let n = this._localX(e), r = this._localY(e), i = this._geom;
		if (n < i.left || n > i.left + i.width) return;
		e.preventDefault();
		try {
			e.currentTarget.setPointerCapture?.(e.pointerId);
		} catch {}
		if (this._hover = null, t === "pan") {
			this._gesture = ju(e.pointerId, n);
			return;
		}
		let a = e.pointerType === "touch";
		if (t === "measure" && this._editable) {
			let t = this._hitTab(n, r);
			if (t >= 0) {
				this._hoverTab = -1, this._emitRanges(Ku(this.selections, t));
				return;
			}
			let i = this._handles();
			for (let t = 0; t < i.length; t++) if (Fu(n, r, i[t] ?? null, a ? 10 : 4)) {
				this._gesture = Lu(e.pointerId, this.selections[t], n, t);
				return;
			}
			let o = this._edgeAt(n, a);
			if (o) {
				this._gesture = Ru(e.pointerId, o.edge, this.selections[o.index], n, o.index);
				return;
			}
		}
		let o = t === "measure" && (e.ctrlKey || e.metaKey || e.shiftKey || this.addArmed);
		if (this.holdMs !== null && t === "measure" && e.pointerType !== "mouse") {
			window.clearTimeout(this._held?.timer);
			let t = {
				id: e.pointerId,
				x: n,
				y: r,
				timer: 0,
				live: !1
			};
			t.timer = window.setTimeout(() => {
				this._held === t && (t.live = !0, this._gesture = Au(t.id, t.x, "measure", o), this._hover = { x: t.x });
			}, this.holdMs), this._held = t;
		} else this._gesture = Au(e.pointerId, n, t, o);
	}
	_emitTap(e) {
		let t = this._shownView ?? this.view;
		t && this.dispatchEvent(new CustomEvent("chart-tap", {
			detail: { timeMs: Cu(e, this._geom, t) },
			bubbles: !0,
			composed: !0
		}));
	}
	_onPointerMove(e) {
		let t = this._localX(e), n = this._held;
		if (n && n.id === e.pointerId && !n.live) Math.hypot(t - n.x, this._localY(e) - n.y) > 8 && (window.clearTimeout(n.timer), this._held = null);
		else if (this._gesture.kind !== "idle") this._gesture = zu(this._gesture, e.pointerId, t), n?.live && n.id === e.pointerId && (this._hover = Math.abs(t - n.x) < 5 ? { x: t } : null);
		else if (e.pointerType === "mouse") {
			let n = this._geom, r = this._localY(e);
			this._hover = t >= n.left && t <= n.left + n.width ? { x: t } : null;
			let i = this._handles().some((e) => Fu(t, r, e, 4));
			this._hoverTab = this._hitTab(t, r), this._hoverMove = i, this._hoverEdge = i || this._hoverTab >= 0 ? null : this._edgeAt(t, !1)?.edge ?? null;
		}
	}
	_onPointerUp(e) {
		let t = this.view;
		if (!t) return;
		let n = e.currentTarget;
		n.hasPointerCapture?.(e.pointerId) && n.releasePointerCapture(e.pointerId);
		let r = this._held;
		if (r && r.id === e.pointerId && (window.clearTimeout(r.timer), this._held = null, this._hover = null, !r.live)) return this._emitTap(r.x);
		let i = this._shownView ?? t, a = this._gesture.kind === "dragging" && this._gesture.intent === "measure" && this._gesture.pointerId === e.pointerId, o = Vu(this._gesture, e.pointerId, this._localX(e), this._geom, i);
		this._gesture = o.gesture, a && o.kind === "none" && !r && this._emitTap(this._localX(e)), o.kind === "zoom" && o.selection ? this.dispatchEvent(new CustomEvent("zoom-selected", {
			detail: { range: o.selection },
			bubbles: !0,
			composed: !0
		})) : o.kind === "back" ? e.pointerType === "mouse" && this.dispatchEvent(new CustomEvent("zoom-back", {
			bubbles: !0,
			composed: !0
		})) : o.kind === "pan" ? this.bounds && o.panMs !== 0 && this._emitView(Yu(t, o.panMs, this.bounds)) : (o.kind === "new" || o.kind === "edit") && this._emitRanges(Gu(this.selections, o));
	}
	_onPointerCancel(e) {
		this._held?.id === e.pointerId && (window.clearTimeout(this._held.timer), this._held = null, this._hover = null), this._gesture = Hu(this._gesture, e.pointerId);
	}
	_onPointerLeave() {
		this._hover = null, this._hoverEdge = null, this._hoverMove = !1, this._hoverTab = -1;
	}
	_onWheel(e) {
		let t = this.view, n = this.bounds;
		if (!t || !n) return;
		let r = this._geom, i = this._localX(e);
		if (i < r.left || i > r.left + r.width) return;
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			let a = Xu(t, n, Cu(i, r, t), Math.exp(e.deltaY * .0015));
			(a.startMs !== t.startMs || a.endMs !== t.endMs) && this._emitView(a);
			return;
		}
		if (!(e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return;
		let a = e.deltaX === 0 ? e.deltaY : e.deltaX;
		if (t.startMs === n.startMs && t.endMs === n.endMs) return;
		e.preventDefault();
		let o = Yu(t, Ju(-a, r, t), n);
		(o.startMs !== t.startMs || o.endMs !== t.endMs) && this._emitView(o);
	}
	_bandRect(e, t, n, r) {
		let i = Du(e, t);
		if (!i) return k;
		let a = this._geom, o = wu(i.startMs, a, t), s = wu(i.endMs, a, t), c = this._mTop, l = this._height - this._mTop - this._mBottom, u = c + l / 2, d = (e, t) => r && t ? O`<rect class="grip" x=${e - 3.5} y=${u - 14} width="7" height="28" rx="3.5"></rect>` : k;
		return r ? O`${d(o, i.startMs === e.startMs)}${d(s, i.endMs === e.endMs)}` : O`
      <rect class="band ${n}" x=${o} y=${c} width=${Math.max(1, s - o)} height=${l}></rect>
      <line class="edge ${n}" x1=${o} x2=${o} y1=${c} y2=${c + l}></line>
      <line class="edge ${n}" x1=${s} x2=${s} y1=${c} y2=${c + l}></line>`;
	}
	_tab(e, t, n) {
		let r = this._tabRect(e, n);
		if (!r) return k;
		let { box: i, close: a } = r, o = a.x + a.w / 2 - 1, s = i.y + i.h / 2;
		return O`<g class="tab ${this._hoverTab === t ? "hot" : ""}">
      <rect x=${i.x} y=${i.y} width=${i.w} height=${i.h} rx=${i.h / 2}></rect>
      <text x=${i.x + 9} y=${i.y + 11.5}>${t + 1}</text>
      <path d="M${o - 3} ${s - 3}l6 6M${o + 3} ${s - 3}l-6 6"></path>
    </g>`;
	}
	_tierCache = null;
	_tierSpans(e, t) {
		let n = this._tierCache;
		if (n && n.tou === e && n.zone === this.touZone && n.start === t.startMs && n.end === t.endMs) return n.spans;
		let r = ou(t, e, (e) => su(e, this.touZone));
		return this._tierCache = {
			tou: e,
			zone: this.touZone,
			start: t.startMs,
			end: t.endMs,
			spans: r
		}, r;
	}
	_fmtTick(e) {
		let t = Math.abs(e);
		return e.toLocaleString(this.locale, { maximumFractionDigits: t >= 100 ? 0 : t >= 1 ? 2 : 3 });
	}
	_fmtTipValue(e) {
		let t = Math.abs(e);
		return e.toLocaleString(this.locale, { maximumFractionDigits: t >= 100 ? 0 : t >= 10 ? 1 : t >= 1 ? 2 : 3 });
	}
	_fmtTimeTick(e, t) {
		return t.endMs - t.startMs > 1296e5 ? fu(e, this.timeZone, this.locale) : (e + su(e, this.timeZone)) % 36e5 == 0 ? uu(e, this.timeZone, this.locale) : du(e, this.timeZone, this.locale);
	}
	_sceneCache = null;
	_scene(e) {
		let t = this._geom, n = [
			this.series,
			e.startMs,
			e.endMs,
			this._width,
			this._height,
			this.timeZone
		], r = this._sceneCache;
		if (r && r.key.every((e, t) => e === n[t])) return r.scene;
		let i = this._height - this._mBottom, a = i - this._mTop, o = e.endMs - e.startMs, s = o * .02, c = [0, 1].map((t) => {
			let n = this.series.filter((e) => e.axis === t);
			if (n.length === 0) return null;
			let r = [];
			for (let t of n) for (let n of t.points) n.v !== null && n.t >= e.startMs - s && n.t <= e.endMs + s && r.push(n.v);
			if (r.length === 0) for (let e of n) for (let t of e.points) t.v !== null && r.push(t.v);
			return {
				unit: n[0].unit,
				axis: mu(r, 5, n.every((e) => e.anchorZero))
			};
		}), l = c[0] ?? c[1], u = c[0] ? c[1] ?? null : null, d = (e, t) => {
			let n = (e === 1 && u ? u : l).axis;
			return i - (t - n.min) / (n.max - n.min) * a;
		}, f = (n) => wu(n, t, e), p = {
			leftAxis: l,
			rightAxis: u,
			paths: this.series.map((n) => {
				let r = bu(n.points.filter((t) => t.t >= e.startMs - o * .05 && t.t <= e.endMs + o * .05), e, Math.floor(t.width)), i = "", a = "", s = !1, c = null, l = !1;
				for (let e of r) {
					if (e.v === null) {
						s = !1, l = c !== null;
						continue;
					}
					let t = f(e.t), r = d(n.axis, e.v);
					l && c && (a += `M${c.x.toFixed(1)} ${c.y.toFixed(1)}L${t.toFixed(1)} ${r.toFixed(1)}`), l = !1, i += `${s ? "L" : "M"}${t.toFixed(1)} ${r.toFixed(1)}`, s = !0, c = {
						x: t,
						y: r
					};
				}
				return {
					s: n,
					d: i,
					bridge: a
				};
			}),
			xTicks: yu(e, su(e.startMs, this.timeZone), Math.max(3, Math.floor(t.width / 110))),
			yOfAxis: d
		};
		return this._sceneCache = {
			key: n,
			scene: p
		}, p;
	}
	render() {
		let e = this._width, t = this._height, n = this._geom, r = this._shownView;
		if (!r) return D`<svg viewBox="0 0 ${e} ${t}" width="100%" height=${t} role="img" aria-label="No data"></svg>`;
		let i = this._mTop, a = t - this._mBottom, o = a - i, s = r.endMs - r.startMs, { leftAxis: c, rightAxis: l, paths: u, xTicks: d, yOfAxis: f } = this._scene(r), p = Math.abs(r.endMs - (this.now ?? Date.now())) <= 3e5, m = (e) => wu(e, n, r), h = this.tou, g = h && h.showOnChart ? this._tierSpans(h, r) : [], _ = this._gesture, v = _.kind === "dragging" ? Uu(_, n, r) : null, y = qu(this.selections, _, n, r), b = this.mode === "measure", x = b ? y.map((e) => Pu(e, n, r, i)) : [], S = b ? "measure" : "measure inactive", C = k;
		if (this._hover && (this._gesture.kind === "idle" || this._held?.live) && this.series.length > 0) {
			let t = Cu(this._hover.x, n, r), o = Math.max(s / 40, 12e5), c = [];
			for (let e of this.series) {
				let n = xu(e.points, t), r = n === null ? null : e.points[n];
				r && r.v !== null && Math.abs(r.t - t) < o && c.push({
					name: e.name,
					color: e.color,
					text: `${this._fmtTipValue(r.v)}${e.unit ? ` ${e.unit}` : ""}`,
					px: m(r.t),
					py: f(e.axis, r.v)
				});
			}
			if (c.length > 0) {
				let n = this.tou ? this.tou.tiers.get(iu(this.tou, t, (e) => su(e, this.touZone)))?.name : void 0, r = du(t, this.timeZone, this.locale) + (n ? `  ${n}` : ""), o = this.series.length > 1, s = Math.max(r.length, ...c.map((e) => o ? e.name.length + e.text.length + 3 : e.text.length)) * 6.6 + (o ? 34 : 16), l = 24 + c.length * 18, u = this._hover.x, d = u + 14 + s > e - 4 ? u - 14 - s : u + 14, f = i + 4;
				C = O`
          <line class="cross" x1=${u} x2=${u} y1=${i} y2=${a}></line>
          ${c.map((e) => O`<circle class="dot" cx=${e.px} cy=${e.py} r="3.5" fill=${e.color}></circle>`)}
          <g class="tip" transform="translate(${d} ${f})">
            <rect width=${s} height=${l} rx="4"></rect>
            <text class="tip-head" x="8" y="16">${r}</text>
            ${c.map((e, t) => O`
                ${o ? O`<circle cx="13" cy=${34 + t * 18 - 4} r="4" fill=${e.color}></circle>` : k}
                <text x=${o ? 23 : 8} y=${34 + t * 18}>${o ? `${e.name}: ${e.text}` : e.text}</text>`)}
          </g>`;
			}
		}
		let w = [], T = Math.min(...c.axis.ticks.map((e) => f(0, e)));
		if (this.compact) for (let e of c.axis.ticks.map((e) => f(0, e)).sort((e, t) => e - t)) (!w.length || e - w[w.length - 1] >= 13) && w.push(e);
		let E = (e) => !this.compact || e === T || w.includes(e), ee = this._gesture.kind !== "idle", te = [c.unit, l?.unit].filter((e) => !!e).join(" and ");
		return D`
      <svg
        viewBox="0 0 ${e} ${t}"
        width="100%"
        height=${t}
        role="img"
        aria-label=${`History chart${te ? `, ${te}` : ""}. ` + (this.mode === "measure" ? "Drag across the chart to measure. Hold Ctrl or Shift to add another range. Right-drag to zoom, right-click to zoom back out." : "Drag across the chart to zoom. Click to zoom back out. Right-drag to measure.")}
        class=${this.mode === "measure" ? "measuring" : "zooming"}
      >
        <defs>
          <clipPath id="plot-clip"><rect x=${n.left} y=${i} width=${n.width} height=${o}></rect></clipPath>
        </defs>

        <text class="unit" x=${n.left - 8} y=${this.compact ? a + 18 : 12} text-anchor="end">${c.unit}</text>
        ${c.axis.ticks.map((e) => O`
            <line class="grid" x1=${n.left} x2=${n.left + n.width} y1=${f(0, e)} y2=${f(0, e)}></line>
            ${E(f(0, e)) ? O`<text class="tick" x=${n.left - 8} y=${f(0, e) + 4} text-anchor="end">${this._fmtTick(e)}</text>` : k}`)}
        ${l ? O`<text class="unit" x=${n.left + n.width + 8} y="12" text-anchor="start">${l.unit}</text>
              ${l.axis.ticks.map((e) => O`<text class="tick" x=${n.left + n.width + 8} y=${f(1, e) + 4} text-anchor="start">${this._fmtTick(e)}</text>`)}` : k}
        ${h ? g.map((e) => {
			let t = h.tiers.get(e.tier);
			return O`<rect class="tier" x=${m(e.startMs)} y=${a + 2} width=${Math.max(1, m(e.endMs) - m(e.startMs))} height="4" fill=${t?.color ?? "#888"}><title>${t?.name ?? e.tier}</title></rect>`;
		}) : k}
        ${d.map((e) => O`
            <line class="grid v" x1=${m(e)} x2=${m(e)} y1=${i} y2=${a}></line>
            ${this.timeLabels && !(p && m(e) > n.left + n.width - 44) ? O`<text class="tick time" x=${m(e)} y=${a + 18} text-anchor="middle">${this._fmtTimeTick(e, r)}</text>` : k}`)}
        ${this.timeLabels && p ? O`<text class="tick time" x=${n.left + n.width} y=${a + 18} text-anchor="end">Now</text>` : k}

        <g clip-path="url(#plot-clip)">
          ${y.map((e) => this._bandRect(e, r, S, !1))}
          ${u.map(({ s: e, d: t, bridge: n }) => O`
              ${n ? O`<path class="bridge" d=${n} stroke=${e.color} stroke-width=${this.strokeWidth}></path>` : k}
              <path class="line" d=${t} stroke=${e.color} stroke-width=${e.width ?? this.strokeWidth} stroke-dasharray=${e.dash ? "5 4" : k}></path>`)}
          ${v && _.kind === "dragging" ? this._bandRect(v, r, _.intent === "zoom" ? "zoom live" : "measure live", !1) : k}
        </g>
        ${b ? y.map((e) => this._bandRect(e, r, "measure", !0)) : k}
        ${x.map((e, t) => e ? O`<g class="handle ${_.kind === "moving" && _.index === t ? "active" : ""}">
                <rect x=${e.x} y=${e.y} width=${e.w} height=${e.h} rx=${e.h / 2}></rect>
                <path d="M${e.x + 9} ${e.y + 4}v6M${e.x + 15} ${e.y + 4}v6M${e.x + 21} ${e.y + 4}v6"></path>
              </g>` : k)}
        ${b && y.length > 1 ? y.map((e, t) => this._tab(e, t, r)) : k}
        ${C}

        <rect
          class="overlay ${ee ? "dragging" : ""} ${this._gesture.kind === "moving" ? "moving" : ""} ${this._hoverEdge ? "edge" : ""} ${this._hoverMove ? "grab" : ""} ${this._hoverTab >= 0 ? "remove" : ""}"
          x=${n.left}
          y=${i}
          width=${n.width}
          height=${o}
          @pointerdown=${(e) => this._onPointerDown(e)}
          @pointermove=${(e) => this._onPointerMove(e)}
          @pointerup=${(e) => this._onPointerUp(e)}
          @pointercancel=${(e) => this._onPointerCancel(e)}
          @pointerleave=${() => this._onPointerLeave()}
          @wheel=${(e) => this._onWheel(e)}
          @contextmenu=${(e) => e.preventDefault()}
        ></rect>
      </svg>
    `;
	}
	static styles = o`
    :host {
      display: block;
      width: 100%;
      user-select: none;
      -webkit-user-select: none;
    }
    svg {
      display: block;
      overflow: visible;
    }
    .grid {
      stroke: var(--divider-color, rgba(127, 127, 127, 0.3));
      stroke-width: 1;
    }
    .grid.v {
      stroke-opacity: 0.6;
    }
    .tick,
    .unit {
      fill: var(--secondary-text-color, #9b9b9b);
      font-size: 11.5px;
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    .line {
      fill: none;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .band.measure {
      fill: var(--primary-color, #03a9f4);
      fill-opacity: 0.2;
    }
    .band.zoom {
      fill: var(--secondary-text-color, #888);
      fill-opacity: 0.35;
    }
    .band.inactive {
      fill-opacity: 0.1;
    }
    .edge {
      stroke-width: 1.5;
    }
    .edge.measure {
      stroke: var(--primary-color, #03a9f4);
    }
    .edge.zoom {
      stroke: var(--secondary-text-color, #888);
    }
    .edge.inactive {
      stroke-dasharray: 4 3;
      stroke-opacity: 0.6;
    }
    .grip {
      fill: var(--primary-color, #03a9f4);
      stroke: var(--card-background-color, #1c1c1c);
      stroke-width: 1.5;
      pointer-events: none;
    }
    .overlay {
      fill: transparent;
      touch-action: pan-y; /* vertical scroll still works; horizontal drags reach us */
      cursor: zoom-in;
    }
    svg.measuring .overlay {
      cursor: crosshair;
    }
    .overlay.edge,
    .overlay.dragging {
      cursor: ew-resize;
    }
    .overlay.grab {
      cursor: grab;
    }
    .overlay.remove {
      cursor: pointer;
    }
    .overlay.moving {
      cursor: grabbing;
    }
    .bridge {
      fill: none;
      stroke-dasharray: 2 4;
      stroke-linecap: round;
      opacity: 0.7;
    }
    .handle rect {
      fill: var(--primary-color, #03a9f4);
      fill-opacity: 0.55;
      stroke: var(--card-background-color, #1c1c1c);
      stroke-width: 1;
      pointer-events: none;
    }
    .handle path {
      stroke: var(--card-background-color, #1c1c1c);
      stroke-width: 1.5;
      stroke-linecap: round;
      fill: none;
      pointer-events: none;
    }
    .handle.active rect {
      fill-opacity: 0.95;
    }
    .tier {
      fill-opacity: 0.9;
    }
    .tab rect {
      fill: var(--primary-color, #03a9f4);
      fill-opacity: 0.75;
      pointer-events: none;
    }
    .tab.hot rect {
      fill: var(--error-color, #db4437);
      fill-opacity: 0.95;
    }
    .tab text {
      fill: var(--text-primary-color, #fff);
      font-size: 10.5px;
      font-weight: 600;
      pointer-events: none;
    }
    .tab path {
      stroke: var(--text-primary-color, #fff);
      stroke-width: 1.6;
      stroke-linecap: round;
      pointer-events: none;
    }
    .cross {
      stroke: var(--secondary-text-color, #888);
      stroke-width: 1;
      stroke-dasharray: 3 3;
      pointer-events: none;
    }
    .dot {
      stroke: var(--card-background-color, #fff);
      stroke-width: 1.5;
      pointer-events: none;
    }
    .tip {
      pointer-events: none;
    }
    .tip rect {
      fill: var(--secondary-background-color, #333);
      stroke: var(--divider-color, #555);
    }
    .tip text {
      fill: var(--primary-text-color, #fff);
      font-size: 11.5px;
    }
    .tip .tip-head {
      fill: var(--secondary-text-color, #aaa);
    }
  `;
}, td = class extends ed {
	pointer = null;
	latestView = null;
	constructor() {
		super(), this.addEventListener("pointerdown", (e) => {
			e.defaultPrevented && this.pointer === null && (this.pointer = e.pointerId);
		});
		let e = (e) => {
			e.pointerId === this.pointer && (this.pointer = null, this.applyView());
		};
		this.addEventListener("pointerup", e), this.addEventListener("pointercancel", e), this.addEventListener("lostpointercapture", e);
	}
	set dashboardView(e) {
		this.latestView = e, this.pointer === null && this.applyView();
	}
	applyView() {
		let e = this.latestView;
		e && (e.startMs !== this.view?.startMs || e.endMs !== this.view?.endMs) && (this.view = e);
	}
	disconnectedCallback() {
		this.pointer = null, this.applyView(), super.disconnectedCallback();
	}
};
customElements.get("hearth-chart") || customElements.define("hearth-chart", td);
function nd(e, t) {
	let n = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e.trim());
	return n ? `rgba(${parseInt(n[1], 16)}, ${parseInt(n[2], 16)}, ${parseInt(n[3], 16)}, ${t})` : e;
}
function rd(e) {
	return e.reduce((e, t) => e + (t.endMs - t.startMs), 0);
}
// src/card/styles.ts
var id = o`
  :host {
    display: block;
    height: var(--hearth-h, calc(100dvh - var(--hearth-top, var(--header-height, 56px))));
    min-height: 320px;
    font-family: "Bricolage Grotesque", system-ui, sans-serif;
    font-optical-sizing: auto;
    -webkit-tap-highlight-color: transparent;
  }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; border: 0; margin: 0; padding: 0; background: none; cursor: pointer; }
  button:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

  .hearth {
    position: relative;
    height: 100%;
    padding: 10px;
    gap: 10px;
    background: var(--ground);
    font-size: 15px;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    display: grid;
    overflow: hidden;
  }
  .hearth.stack { grid-template-columns: minmax(0, 1fr); }
  .hearth.rail { grid-template-columns: 360px minmax(0, 1fr); }
  .hearth.rail.tall { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .hearth.tall .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 150px; }
  .hearth.tall .tiles > .tile:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .tiles { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
  .hearth.bare { display: flex; align-items: center; justify-content: center; }
  .nothing { margin: 0; padding: 0 24px; max-width: 34em; text-align: center; color: var(--ink); opacity: 0.72; }

  .tile {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    border-radius: 26px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
    background: var(--bg);
    color: var(--ink);
    overflow: hidden;
    transition: background-color 250ms ease, color 250ms ease, transform 140ms ease-out;
  }
  .rail .tile { border-radius: 22px; padding: 14px 16px; }
  .tile:has(> .hit:active) { transform: scale(0.98); transition-duration: 250ms, 250ms, 80ms; }
  .hit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
  .hit:focus-visible { outline-offset: -4px; }
  .top, .bottom { position: relative; z-index: 1; pointer-events: none; }
  .top { display: flex; justify-content: space-between; align-items: center; font-weight: 600; min-height: 20px; }
  .name { opacity: 0.92; }
  .bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .words { min-width: 0; flex: 1 1 auto; }
  .head { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.08; white-space: nowrap; overflow: hidden; }
  .rail .head { font-size: 23px; }
  .head.f1 { font-size: 21px; }
  .head.f2 { font-size: 19px; }
  .head.wrap { font-size: 19px; white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .sub { margin-top: 5px; opacity: 0.92; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .sub:empty { display: none; }

  .meter { display: flex; align-items: center; gap: 7px; }
  .tcov { position: relative; width: 64px; height: 64px; margin: -4px -4px -42px 0; border-radius: 12px; overflow: hidden; flex: none; background: var(--track); }
  .tcov img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .meter .tr { width: 46px; height: 8px; border-radius: 4px; overflow: hidden; display: block; background: var(--track); }
  .meter .fl { display: block; height: 100%; border-radius: 4px; background: var(--ink); transition: width 250ms ease; }

  .ctl { pointer-events: auto; position: relative; z-index: 2; flex: none; transition: transform 140ms ease-out; }
  .ctl:active { transform: scale(0.94); transition-duration: 80ms; }
  .stepper { display: flex; align-items: center; height: 44px; border-radius: 999px; background: var(--track); }
  .stepper button { width: 44px; height: 44px; font-size: 20px; border-radius: 999px; }
  .stepper b { font-size: 18px; min-width: 2.2em; text-align: center; }
  .stepper .sv { width: auto; min-width: 48px; padding: 0 2px; font-size: 18px; font-weight: 700; }
  .stepper .sv small { font-size: 12px; white-space: nowrap; }
  .stepper.pend .sv { box-shadow: inset 0 0 0 2px var(--ink); }
  .play { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--ink); }
  .play .tri { display: block; margin-left: 4px; width: 0; height: 0; border-style: solid; border-width: 10px 0 10px 16px; border-color: transparent transparent transparent var(--bg); }
  .play .bars { display: flex; gap: 5px; }
  .play .bars i { width: 5px; height: 18px; border-radius: 2px; background: var(--bg); }
  .chip { display: flex; align-items: center; height: 44px; padding: 0 16px; border-radius: 999px; font-weight: 700; background: var(--track); color: var(--ink); }
  .chip.inv { background: var(--ink); color: var(--bg); }
  .chip .more { margin-left: 6px; font-weight: 600; opacity: 0.75; }

  .wall .stepper, .wall .chip { height: 56px; }
  .wall .stepper button { width: 56px; height: 56px; }
  .wall .play { width: 60px; height: 60px; }

  .stage {
    container-type: size;
    container-name: stage;
    min-height: 0;
    border-radius: 22px;
    padding: 30px 32px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 16px;
    background: var(--bg);
    color: var(--ink);
    transition: background-color 250ms ease;
  }
  .stage.rest { position: relative; isolation: isolate; overflow: hidden; }
  .pics { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  .pics img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 3s ease; }
  .pics img.on { opacity: 1; }
  .pics::after { content: ""; position: absolute; inset: 0; z-index: 2; background: var(--veil); }
  .clock { font-size: min(120px, 17cqh, 20cqw); font-weight: 700; letter-spacing: -0.04em; line-height: 0.95; }
  .date { margin-top: 10px; font-size: min(24px, 4cqh); font-weight: 600; opacity: 0.92; }
  .label { font-weight: 600; opacity: 0.92; margin-bottom: 10px; }
  .label.pin { display: inline-flex; align-items: center; min-height: 44px; margin: -13px 0 -3px -12px; padding: 0 12px; border-radius: 999px; }
  .label.pin::after { content: ""; width: 7px; height: 7px; margin: -4px 0 0 10px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg); opacity: 0.8; }
  .label.pin:active { background: var(--raise); }
  .rtop { display: block; align-self: flex-start; text-align: left; border-radius: 18px; }
  .rmid { transition: opacity 260ms ease, visibility 0s; }
  .rmid.hid { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 260ms ease, visibility 0s 260ms; }
  .stage.rest.pic .fav:not(.on) { background: var(--card); }
  .stage.rest.pic .fav, .stage.rest.pic .hours { box-shadow: var(--lift); }
  .stage.rest.pic .dy { box-shadow: var(--ring, 0 0 #0000), var(--lift); }
  .stage.rest.pic .dy.on { --ring: inset 0 0 0 3px var(--di, var(--ink)); }
  .stage.rest.pic .rtop, .stage.rest.pic .label, .stage.rest.pic .wx > button { text-shadow: 0 0 2px var(--glow), 0 1px 10px var(--glow); }
  .stage.rest.pic .rtop, .stage.rest.pic .label.pin, .stage.rest.pic .wx > button { position: relative; }
  .stage.rest.pic .rtop::before, .stage.rest.pic .label.pin::before, .stage.rest.pic .wx > button::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: 999px; background: var(--pool); box-shadow: 0 0 0 26px var(--pool); filter: blur(22px); }
  .favs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
  .fav { border-radius: 18px; padding: 6px 6px 10px; display: flex; flex-direction: column; gap: 8px; min-height: 44px; min-width: 0; text-align: left; background: var(--raise); transition: transform 140ms ease-out, background-color 250ms ease; }
  .fav:active { transform: scale(0.96); transition-duration: 80ms; }
  .fav.on { background: var(--fbg); color: var(--fink); }
  .cov { position: relative; display: block; aspect-ratio: 1; max-height: 14cqh; border-radius: 12px; overflow: hidden; background: var(--cov); }
  .cov img { position: absolute; inset: 0; margin: auto; max-width: 100%; max-height: 100%; border-radius: inherit; }
  img.art.gone { visibility: hidden; }
  .fav span:last-child { font-size: 13px; font-weight: 600; padding: 0 2px; line-height: 1.2; hyphens: auto; -webkit-hyphens: auto; overflow-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .wx { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: end; column-gap: 36px; }
  .wx > .hwrap { grid-column: 1 / -1; display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  .wx > .hwrap.on { grid-template-rows: 1fr; }
  .hwrap > div { min-height: 0; overflow: hidden; margin: 0 -30px; padding: 0 30px; }
  .hours { margin-bottom: 10px; border-radius: 18px; padding: 10px 14px 8px; background: var(--db, var(--raise)); color: var(--di, inherit); display: flex; flex-direction: column; gap: 6px; }
  .hf { font-size: 15px; font-weight: 600; opacity: 0.92; }
  .hg { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; text-align: center; }
  .hr { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; }
  .ht { font-size: 13px; font-weight: 600; opacity: 0.92; white-space: nowrap; }
  .hr .wg { width: 26px; height: 26px; margin: 2px 0; }
  .hr .c { font-size: 12px; line-height: 30px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .hr b { font-size: 17px; line-height: 1.2; }
  .hp { font-size: 12px; min-height: 1.2em; opacity: 0.92; }
  button.dy { width: 100%; transition: background-color 250ms ease, color 250ms ease, box-shadow 150ms ease, transform 140ms ease-out; }
  button.dy:active { transform: scale(0.96); transition-duration: 80ms; }
  .dy.on { box-shadow: inset 0 0 0 3px var(--di, var(--ink)); }
  .wx > button { display: flex; align-items: center; gap: 14px; padding-bottom: 6px; text-align: left; }
  .wx .deg { font-size: min(64px, 9cqh); font-weight: 700; letter-spacing: -0.03em; line-height: 1; }
  .wx .cond { font-size: 19px; line-height: 1.35; display: flex; flex-direction: column; gap: 2px; white-space: nowrap; }
  .wx .cond > span { opacity: 0.92; }
  .wx .cond .wg { width: 34px; height: 34px; stroke-width: 1.5; }
  .fc { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; text-align: center; }
  .dy { padding: 12px 4px 13px; border-radius: 18px; background: var(--db, var(--raise)); color: var(--di, inherit); display: flex; flex-direction: column; align-items: center; min-width: 0; transition: background-color 250ms ease, color 250ms ease; }
  .dy .d { font-weight: 600; opacity: 0.92; }
  .dy .wg { width: 30px; height: 30px; margin: 4px 0 2px; }
  .dy .c { margin: 4px 0 2px; line-height: 30px; opacity: 0.92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .dy .hi { font-size: 20px; font-weight: 700; line-height: 1.3; }
  .dy .lo { opacity: 0.92; }
  .fc.pd { gap: 5px; font-size: 12px; margin: 0 0 8px; }
  .fc.pd .dy { padding: 6px 2px 7px; border-radius: 12px; }
  .fc.pd .wg { width: 22px; height: 22px; margin: 2px 0 1px; }
  .fc.pd .c { line-height: 22px; margin: 2px 0 1px; }
  .fc.pd .hi { font-size: 15px; line-height: 1.2; }
  .wg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; overflow: visible; display: block; }
  .wg .solid { fill: currentColor; }
  .wg .bgf { fill: var(--gbg, none); }
  .wg .ns { vector-effect: non-scaling-stroke; }
  .fig .big:has(.fsky) { display: flex; align-items: center; gap: 8px; }
  .fsky .wg { width: 26px; height: 26px; }

  .stack .tile { transition: background-color 250ms ease, color 250ms ease, transform 140ms ease-out, flex 220ms ease-out, padding 220ms ease-out, border-radius 220ms ease-out; }
  .tiles { --bar: 56px; }
  .tile.shut { flex: 0 0 var(--bar); padding: 0 16px; border-radius: 22px; flex-direction: row; align-items: center; gap: 12px; }
  .k1 > .tile.open { gap: 8px; }
  .k1 .ohead { gap: 6px; }
  .k1 .ohrow { gap: 8px; }
  .k1 .hmap { gap: 4px; }
  .k1 .floor { padding: 3px; gap: 3px; }
  .k1 .etop, .k1 .figs { gap: 6px; }
  .k1 .eview { gap: 8px; }
  .stack .tile.open { transition: background-color 250ms ease, color 250ms ease, transform 140ms ease-out, flex 220ms ease-out, border-radius 220ms ease-out; }
  .tile.open.fit > * { flex: none !important; }
  .tiles.k2 { --bar: 44px; }
  .wall .tiles.k2 { --bar: 56px; }

  .k3 > .tile.open { padding: 10px; }
  .k4 > .tile.open .ohead > .top { display: none; }
  .k4 > .tile.open .ohead { min-height: 44px; }
  .tile.shut .name { position: relative; z-index: 1; pointer-events: none; font-weight: 600; flex: none; }
  .bhead { position: relative; z-index: 1; pointer-events: none; font-size: 17px; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .tile.open { justify-content: flex-start; gap: 12px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
  .tile.open > *, .stage.eopen > * { animation: hearth-in 220ms ease-out both; }
  @keyframes hearth-in { from { opacity: 0; } to { opacity: 1; } }
  .stage.rest { animation: hearth-in 220ms ease-out both; }
  .hearth.rail > .stage.rest, .hearth.rail > .stage.eopen > * { animation: none; }
  .ghost, .ghost * { animation: none !important; }

  .ohrow { display: flex; flex-direction: column; gap: 12px; flex: none; }
  .stage .ohrow { flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 20px; }
  .t-climate .ohrow { flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .ohead { position: relative; display: flex; flex-direction: column; gap: 12px; text-align: left; width: 100%; min-width: 0; flex: 1 1 auto; border-radius: 12px; }
  .ohit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
  .ohead .top, .ohead .words { position: relative; z-index: 1; pointer-events: none; }
  .ohead .words { width: 100%; }
  .band { display: flex; align-items: center; gap: 10px; flex: none; }
  .band .ctl { pointer-events: auto; }
  .chip.mode { gap: 8px; }
  .chip.sel .chev, .chip .chev { font-weight: 700; }
  .stage.eopen .ohead .head { font-size: 34px; }
  .stage.eopen .ohead .head.f1 { font-size: 30px; }
  .stage.eopen .ohead .head.f2, .stage.eopen .ohead .head.wrap { font-size: 26px; }
  .stage.eopen .ohead .sub { margin-top: 6px; font-size: 17px; }

  .stage.eopen { padding: 24px; justify-content: flex-start; gap: 18px; overflow-y: auto; scrollbar-width: none; }

  .eview { display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto; min-height: 0; }
  .etop { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; flex: none; }
  .fig:is(.cost, .pk) { grid-column: 1 / -1; flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 14px 16px 15px; }
  .cw { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .fig:is(.cost, .pk) .big { font-size: 44px; letter-spacing: -0.03em; }
  .fig:is(.cost, .pk) .big.none { font-size: 22px; line-height: 44px; letter-spacing: 0; }
  .fig:is(.cost, .pk) .big.f1 { font-size: 38px; }
  .fig:is(.cost, .pk) .big.f2 { font-size: 33px; }
  .fig:is(.cost, .pk) .note { font-size: 15px; }
  .wk { display: flex; align-items: flex-end; gap: 5px; height: 52px; flex: none; }
  .wk i { display: block; width: 9px; border-radius: 2px; background: var(--ink); opacity: 0.4; }
  .wk i.today { opacity: 1; }
  .stage .etop { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 10px; }
  .stage .fig:is(.cost, .pk) { grid-column: 1; grid-row: 1 / span 2; padding: 18px 20px 20px; }
  .stage .fig:is(.cost, .pk) .big { font-size: 64px; }
  .stage .fig:is(.cost, .pk) .big.f1 { font-size: 56px; }
  .stage .fig:is(.cost, .pk) .big.f2 { font-size: 48px; }
  .stage .fig:is(.cost, .pk) .note { font-size: 17px; }
  .stage .wk { height: 88px; gap: 7px; }
  .stage .wk i { width: 14px; border-radius: 3px; }
  .stage .etop .fig:not(.cost, .pk) { padding: 14px 16px; }
  .stage .etop .fig:not(.cost, .pk) .big { font-size: 30px; }
  .stage .etop .fig:not(.cost, .pk) .note { font-size: 15px; }
  .stage .etop.pk .fig.cost { grid-row: 1; }
  .stage .etop.pk .fig.pk { grid-column: 1; grid-row: 2; }
  .stage .etop.pk .fig:is(.cost, .pk) { padding: 14px 20px 15px; }
  .stage .etop.pk .fig:is(.cost, .pk) .big { font-size: 44px; }
  .stage .etop.pk .fig:is(.cost, .pk) .big.f1 { font-size: 38px; }
  .stage .etop.pk .fig:is(.cost, .pk) .big.f2 { font-size: 33px; }
  .stage .etop.pk .wk { height: 52px; gap: 6px; }
  .fig.pk .note { white-space: normal; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
  .fig.pk .cw { flex: 1 1 auto; }
  .wk.pkm { align-items: flex-end; }
  .wk.pkm i { height: 40%; min-height: 8px; opacity: 1; }
  .wk.pkm i.g-fair { opacity: 0.5; }
  .wk.pkm i.g-poor { background: transparent; box-shadow: inset 0 0 0 2px var(--ink); }
  .wk.pkm i.g-none { opacity: 0.2; }
  .fig.pk.attn { box-shadow: inset 0 0 0 2px var(--redink); background-image: radial-gradient(130% 150% at 50% 100%, rgba(232, 86, 70, 0.4), rgba(232, 86, 70, 0.1) 55%, transparent 80%); }
  .fig.pk.attn.sel { background-image: none; }
  .kq .etop.pk .fig:is(.cost, .pk) { padding: 9px 14px 10px; }
  .kq .etop.pk .cw { gap: 3px; }
  .kq .etop.pk .fig:is(.cost, .pk) .big { font-size: 30px; }
  .kq .etop.pk .fig:is(.cost, .pk) .big.f1 { font-size: 27px; }
  .kq .etop.pk .fig:is(.cost, .pk) .big.f2 { font-size: 24px; }
  .kq .etop.pk .fig:is(.cost, .pk) .note { font-size: 13px; }
  .kq .etop.pk .wk { height: 32px; }
  .stage .etop.nc { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .etop.one .fig:not(.cost, .pk) { grid-column: 1 / -1; }
  .stage .etop.one:not(.nc) .fig:not(.cost, .pk) { grid-column: 2; grid-row: 1 / span 2; }

  .flow { position: relative; flex: 1 1 auto; min-height: 190px; container-type: inline-size; }
  .flow svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .flow path { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .flow path.on { stroke: var(--ink); stroke-width: 3; stroke-dasharray: 1 7; }
  .flow path.off { stroke: var(--track); stroke-width: 2; }
  .pill { position: absolute; width: 28%; height: 30%; min-height: 56px; border-radius: 18px; padding: 10px 14px 11px; display: flex; flex-direction: column; justify-content: space-between; line-height: 1.1; text-align: left; background: var(--panel); white-space: nowrap; }
  .pill span { font-size: 13px; font-weight: 600; opacity: 0.92; }
  .pill b { font-size: 22px; letter-spacing: -0.02em; }
  .pill small { font-size: 13px; font-weight: 600; letter-spacing: 0; }
  .pill b.none { font-size: 15px; letter-spacing: 0; }
  .pill .bv { display: flex; flex-direction: column; gap: 3px; font-size: inherit; opacity: 1; min-width: 0; }
  .pill .bn { font-style: normal; font-size: 11.5px; font-weight: 600; line-height: 1.15; opacity: 0.85; white-space: normal; }
  .flow .pill.hn { height: auto; min-height: 30%; }
  .stage .pill .bn { font-size: 15px; }
  .eview.cpt .flow .pill .bn { display: none; }
  .stage .pill { border-radius: 20px; padding: 14px 18px 16px; }
  .stage .pill span { font-size: 15px; }
  .stage .pill b { font-size: 30px; }
  .stage .pill small { font-size: 15px; }
  .stage .pill b.none { font-size: 17px; }
  @container (max-width: 330px) { .pill { padding: 9px 10px 10px; } .pill b { font-size: 19px; } .pill small { font-size: 12px; } }

  .week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; width: 100%; padding: 12px 0 10px; border-top: 1px solid var(--track); }
  .wd { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 12px; min-width: 0; }
  .wv { opacity: 0.92; white-space: nowrap; }
  .wb { display: flex; align-items: flex-end; justify-content: center; width: 100%; height: 64px; }
  .wb i { display: block; width: 60%; max-width: 24px; border-radius: 3px 3px 0 0; background: var(--ink); opacity: 0.45; }
  .wd.on .wb i { opacity: 1; }
  .wd.on .wv, .wd.on .wl { font-weight: 700; opacity: 1; }
  .wb i.more { opacity: 1; background: linear-gradient(to top, var(--ink) var(--done), transparent var(--done)); box-shadow: inset 0 0 0 1.5px var(--ink); }
  .wd:not(.on) .wb i.more { background: linear-gradient(to top, color-mix(in oklab, var(--ink) 45%, transparent) var(--done), transparent var(--done)); }
  .erow.yet { opacity: 0.6; }
  .wl { opacity: 0.92; }
  .stage .wb { height: 96px; }
  .stage .wd { font-size: 13px; }
  .sel { background: var(--ink) !important; color: var(--bg) !important; }
  .pill, .fig, .row, .back, .chart, .strip, .week { transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .pill:active, .fig:active, .back:active { transform: scale(0.94); transition-duration: 80ms; }

  .figs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .fig { border-radius: 18px; padding: 12px 12px 13px; text-align: left; background: var(--panel); display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .fig .big { font-size: 24px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }
  .fig .big.none { font-size: 17px; letter-spacing: 0; line-height: 24px; }
  .fig small { font-size: 13px; font-weight: 600; letter-spacing: 0; }
  .fig .note { font-size: 13px; line-height: 1.25; opacity: 0.92; }

  .panel { border-radius: 18px; padding: 12px 14px 6px; background: var(--panel); flex: none; }
  .det { flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-width: none; border-radius: 18px; padding: 2px 14px 4px; background: var(--panel); }
  .det > .chart:first-child, .det > .strip:first-child { margin-top: 10px; }
  .rdet { padding: 0 0 6px 12px; }
  .dname { display: flex; justify-content: space-between; gap: 10px; padding-top: 10px; font-size: 15px; line-height: 20px; }
  .det > .dname + .strip { margin-top: 6px; }
  .row.on .chev { display: inline-block; transform: rotate(90deg); }
  .fig.sel, .pill.sel { background: var(--ink); color: var(--bg); }
  .place.sel, .spot.sel { outline: 3px solid var(--ink); outline-offset: 1px; }
  .spot.out { background: transparent; box-shadow: inset 0 0 0 1.5px var(--track); }
  .spot.out svg { opacity: 0.5; }
  .eview.cpt .flow { flex: none; min-height: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .eview.cpt .flow svg { display: none; }
  .eview.cpt .pill { position: static; width: auto; height: auto; min-height: 44px; border-radius: 11px; padding: 5px 9px; gap: 2px; }
  .eview.cpt .pill span { font-size: 10.5px; }
  .eview.cpt .pill b { font-size: 14px; }
  .eview.cpt .pill small, .eview.cpt .pill b.none { font-size: 10.5px; }
  .eview.cpt .fig:is(.cost, .pk) { padding: 7px 12px; gap: 4px; }
  .eview.cpt .fig:is(.cost, .pk) .big { font-size: 24px; }
  .eview.cpt .fig:is(.cost, .pk) .big.f1 { font-size: 21px; }
  .eview.cpt .fig:is(.cost, .pk) .big.f2 { font-size: 18px; }
  .eview.cpt .cw { gap: 2px; }
  .k1 .eview.cpt { gap: 6px; }
  .eview.cpt .fig:is(.cost, .pk) .note { font-size: 12px; }
  .eview.cpt .wk { height: 26px; }
  .eview.cpt .etop .fig:not(.cost, .pk) { min-height: 44px; padding: 6px 10px; gap: 2px; }
  .eview.cpt .etop .fig:not(.cost, .pk) .big { font-size: 15px; }
  .eview.cpt .etop .fig:not(.cost, .pk) small, .eview.cpt .etop .fig:not(.cost, .pk) .note { font-size: 10.5px; }
  .flow .cl { display: none; }
  .ech.pm:focus { outline: none; }
  .ech.pm { display: flex; flex-direction: column; gap: 6px; padding-left: 0; flex: none; cursor: auto; }
  .pmw { position: relative; height: 180px; flex: none;
    --primary-color: var(--ink); --primary-text-color: var(--ink); --text-primary-color: var(--panel);
    --divider-color: color-mix(in srgb, var(--ink) 22%, transparent); --secondary-text-color: color-mix(in srgb, var(--ink) 78%, transparent);
    --secondary-background-color: color-mix(in srgb, var(--bg) 88%, var(--ink)); --card-background-color: var(--panel); --error-color: var(--ink);
    --paper-font-body1_-_font-family: inherit; }
  .pmw hearth-chart { position: absolute; inset: 0; display: block; }
  hearth-chart { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  .pmw .pmsg { position: absolute; inset: 0; display: grid; place-items: center; font-size: 13px; opacity: 0.8; }
  .emore .pmw { height: 150px; }
  .stage .edet > .ech.pm:first-child { flex: 1 1 auto; min-height: 150px; }
  .stage .edet > .ech.pm:first-child .pmw { flex: 1 1 auto; height: auto; min-height: 120px; }
  .ech.pm .pstrip { margin: 0 14px 0 54px; }
  .stack .ech.pm { gap: 3px; }
  .stack .emh { flex-wrap: wrap; gap: 0 10px; }
  .stack .emh .ew { flex: 1 0 100%; line-height: 18px; }
  .stack .emh .er { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .stack .edet .pmw { height: 110px; }
  .stack .kp .edet .pmw { height: 76px; }
  .stack .kz .edet .pmw { height: 68px; }
  .stack .eview.cpt > .edet > .ech.pm:first-child { flex: 1 1 auto; }
  .stack .eview.cpt > .edet > .ech.pm:first-child .pmw { flex: 1 1 auto; height: auto; min-height: 110px; }
  .stack .kp .eview.cpt > .edet > .ech.pm:first-child .pmw { min-height: 76px; }
  .stack .kz .eview.cpt > .edet > .ech.pm:first-child .pmw { min-height: 68px; }
  .stack .kf .edet .pmw { height: 58px; }
  .stack .kf .eview.cpt > .edet > .ech.pm:first-child .pmw { height: auto; min-height: 58px; }
  .pmkey { display: flex; align-items: center; gap: 8px; padding-left: 54px; font-size: 12px; font-weight: 600; opacity: 0.85; }
  .pmkey i { width: 18px; height: 2px; border-radius: 1px; background: var(--ink); opacity: 0.5; }
  .emh { display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 13px; font-weight: 700; }
  .emh .ew { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .emh .ew i { font-style: normal; font-weight: 600; opacity: 0.8; margin-left: 8px; }
  .emh .er { white-space: nowrap; }
  .emh button { height: 32px; min-width: 32px; padding: 0 12px; border-radius: 999px; background: var(--track); font-weight: 700; text-align: center; }
  .emh button.on { background: var(--ink); color: var(--bg); }
  .erow .rm { flex: none; width: 84px; text-align: right; opacity: 0.9; }
  .erow.emhd { min-height: 22px; font-size: 12px; opacity: 0.8; border-bottom: 0; }
  .eview.cpt > .edet > .week { flex: 1 1 auto; max-height: 220px; }
  .eview.cpt.s-cost > .edet > .week { max-height: none; }
  .eview.cpt > .edet > .week .wb { height: auto; flex: 1 1 auto; min-height: 40px; }
  .stage .eview.cpt > .edet > .week .wb { min-height: 64px; }
  .kr .eview.cpt > .edet > .week .wb { min-height: 26px; }
  .spk { display: none; }
  .erow.lit { font-weight: 800; }
  @container stage (min-width: 700px) {
    .eview.cpt .flow .pill .spk { display: block; font-style: normal; position: absolute; left: 14px; right: 14px; top: 40px; bottom: 44px; pointer-events: none; }
    .eview.cpt .flow .pill .spk svg { display: block; position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .eview.cpt .flow .pill .spk path { fill: none; stroke: currentColor; stroke-opacity: 0.45; stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .eview.cpt .flow .pill .spk b { position: absolute; right: 0; top: -27px; font-size: 10.5px; font-weight: 600; letter-spacing: 0; opacity: 0.75; white-space: nowrap; }
  }
  @container stage (min-width: 700px) {
    .eview.cpt { display: grid; grid-template-columns: 200px minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 10px 14px; }
    .eview.cpt > .etop { grid-column: 1; grid-row: 1; grid-template-columns: minmax(0, 1fr); gap: 10px; }
    .eview.cpt > .etop .fig { grid-column: 1 !important; grid-row: auto !important; }
    .eview.cpt .fig:is(.cost, .pk) { padding: 10px 12px; gap: 8px; }
    .eview.cpt .fig:is(.cost, .pk) .note { white-space: nowrap; font-size: 11.5px; }
    .eview.cpt .fig.pk .note { white-space: normal; }
    .eview.cpt .flow .pill .bn { display: block; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .eview.cpt .flow .pill.hn { height: var(--ph); }
    .eview.cpt .flow .pill.hn .spk { bottom: 60px; }
    .eview.cpt .fig:is(.cost, .pk) .wk { height: 24px; gap: 3px; }
    .eview.cpt .fig:is(.cost, .pk) .wk i { width: 7px; }
    .eview.cpt .fig:is(.cost, .pk) .big { font-size: 26px; }
    .eview.cpt .fig:is(.cost, .pk) .big.f1 { font-size: 23px; }
    .eview.cpt .fig:is(.cost, .pk) .big.f2 { font-size: 20px; }
    .eview.cpt .etop .fig:not(.cost, .pk) { padding: 8px 12px; }
    .eview.cpt .etop .fig:not(.cost, .pk) .big { font-size: 17px; }
    .eview.cpt .etop .fig:not(.cost, .pk) .note { font-size: 11.5px; }
    .eview.cpt > .flow { grid-column: 1; grid-row: 2; display: block; min-height: 0; --g: 24px; --ph: calc((100% - (var(--n) - 1) * var(--g)) / var(--n)); }
    .eview.cpt .flow .pill { position: absolute; left: 0 !important; top: calc(var(--i) * (var(--ph) + var(--g))) !important; width: calc(100% - 20px); height: var(--ph); min-height: 0; border-radius: 16px; padding: 10px 14px 11px; gap: 0; }
    .eview.cpt .flow .pill span { font-size: 13px; }
    .eview.cpt .flow .pill b { font-size: 22px; }
    .eview.cpt .flow .pill small, .eview.cpt .flow .pill b.none { font-size: 13px; }
    .eview.cpt .flow .cl { display: block; position: absolute; pointer-events: none; }
    .eview.cpt .flow .cl.v { left: calc((100% - 20px) / 2); top: calc(var(--a) * (var(--ph) + var(--g)) + var(--ph)); height: var(--g); border-left: 2px solid var(--track); transform: translateX(-50%); }
    .eview.cpt .flow .cl.g { right: 6px; width: 14px; top: calc(var(--a) * (var(--ph) + var(--g)) + var(--ph) / 2); height: calc((var(--b) - var(--a)) * (var(--ph) + var(--g))); border: 2px solid var(--track); border-left: 0; border-radius: 0 14px 14px 0; }
    .eview.cpt .flow .cl.v.on { border-left: 3px dotted var(--ink); }
    .eview.cpt .flow .cl.g.on { border: 3px dotted var(--ink); border-left: 0; }
    .eview.cpt > .edet { grid-column: 2; grid-row: 1 / -1; min-height: 0; }
    .eview.cpt > .edet > .ech:first-child { flex: 1 1 auto; display: flex; flex-direction: column; min-height: 150px; }
    .eview.cpt > .edet > .ech:first-child .pmw { flex: 1 1 auto; height: auto; min-height: 150px; }
    .eview.cpt > .edet > .week { flex: 1 1 auto; max-height: 300px; }
    .eview.cpt > .edet > .week .wb { height: auto; flex: 1 1 auto; min-height: 64px; }
  }
  .cmap.cpt .place { grid-template: minmax(44px, 1fr) / minmax(0, 1fr); }
  .cmap.cpt .place { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-height: 44px; }
  .hmap.cmap.cset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 6px; flex: none; }
  .cmap.cset .floor { display: contents; }
  .cmap.cset .place { display: grid; grid-template: "n t" minmax(0, 1fr) "r r" auto / minmax(0, 1fr) auto; align-items: center; column-gap: 6px; min-height: 48px; padding: 0 10px; }
  .cmap.cset .place > * { grid-area: auto; }
  .cmap.cset .place .pname { grid-area: n; padding: 0; align-self: center; }
  .cmap.cset .place .temp { grid-area: t; padding: 0; align-self: center; font-size: 20px; }
  .cmap.cset .place.none .temp { font-size: 13px; }
  .cmap.cset .place.air .pname, .cmap.cset .place.air .temp { align-self: end; }
  .cmap.cset .place.air .rd { grid-area: r; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: baseline; padding: 1px 0 6px; font-size: 12px; font-weight: 600; line-height: 14px; white-space: nowrap; }
  .cmap.cset .place.air .rd > :last-child { justify-self: end; }
  .place .rd em { font-style: normal; font-weight: 500; opacity: 0.75; margin-right: 4px; }
  .place .rd .v { display: inline-block; text-align: right; }
  .place .rd .hi { color: var(--hot); font-weight: 800; }
  .cmap.cset .place.air .dg { display: inline-block; min-width: 2ch; text-align: right; }
  .stack .cmap:not(.cpt) .place.wide.sh .rd { gap: 10px; padding: 0 0 11px 10px; font-size: 12px; line-height: 14px; }
  .cmap.cpt .place .pname { padding: 0 0 0 10px; align-self: center; flex: 0 1 auto; }
  .cmap.cpt .place .temp { padding: 0 10px 0 0; align-self: center; font-size: 20px; flex: none; }
  .stage .cmap.cpt .place .temp { font-size: 26px; padding-right: 12px; }
  .cmap.cpt .place.wide .rd { display: flex; align-items: baseline; gap: 20px; margin-left: auto; padding-right: 10px; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .cmap:not(.cpt) .place.wide .rd { display: flex; align-items: baseline; gap: 20px; align-self: end; justify-self: start; padding: 0 0 14px 12px; font-size: 15px; font-weight: 600; white-space: nowrap; position: relative; z-index: 1; }
  .place.wide .rd em { font-style: normal; font-weight: 500; opacity: 0.75; margin-right: 6px; }
  .place.wide .rd .v { display: inline-block; text-align: right; }
  .place.wide .rd .hi { color: var(--hot); font-weight: 800; }
  .cdet .row.line b.hi { color: var(--hot, #b3261e); font-weight: 800; }
  .cmap.cpt .place.wide .when { display: inline-block; min-width: 8.5ch; text-align: right; font-size: 13px; font-weight: 500; opacity: 0.75; }
  .cmap.cpt .place.wide .dg { display: inline-block; min-width: 2ch; text-align: right; }
  .cmap.cpt .place.none .temp { font-size: 13px; }
  .det.cdet { display: flex; flex-direction: column; }
  .det.cdet > :not(:first-child) { flex: none; }
  .cdet > .ech:first-child { flex: 1 1 auto; display: flex; flex-direction: column; margin-top: 10px; }
  .cdet > .ech.pm .pmw { flex: 1 1 auto; height: auto; min-height: 140px; }
  .stack .cdet > .ech.pm .pmw { min-height: 48px; }
  .stack .cdet.out > .ech.pm .pmw { min-height: 124px; }
  .stack .kz .cdet.out > .ech.pm .pmw { min-height: 110px; }
  .stack .kf .cdet.out > .ech.pm .pmw { min-height: 48px; }
  .tl { position: absolute; left: -40px; width: 35px; text-align: right; font-size: 10.5px; line-height: 1; opacity: 0.85; transform: translateY(-50%); font-variant-numeric: tabular-nums; }
  .tsl { position: absolute; right: 0; transform: translateY(-130%); font-size: 10.5px; line-height: 1; opacity: 0.8; white-space: nowrap; }
  .hstrip { position: relative; display: block; flex: none; height: 10px; margin-top: 5px; border-radius: 3px; background: var(--track); }
  .hstrip i { position: absolute; top: 0; bottom: 0; background: var(--ink); border-radius: 2px; }
  .hstrip .pu { top: 0; line-height: 10px; }
  .ech.pm .hstrip { margin: 0 14px 0 54px; }
  .cdet.ran > .week { flex: 1 1 auto; padding: 8px 0 0; border-top: 0; gap: 3px; max-height: 220px; }
  .cdet.ran .wd { gap: 2px; font-size: 10.5px; }
  .cdet.ran .wb { height: auto; flex: 1 1 auto; min-height: 34px; }
  .cdet.ran .wu { align-self: end; font-size: 10.5px; opacity: 0.8; }
  .stage .cdet.ran > .week { max-height: none; }
  .stage .cdet.ran .wd { font-size: 12px; }
  .stage .cdet.ran .wb { min-height: 26px; }
  .rstrip { display: flex; align-items: center; gap: 8px; margin-top: 18px; flex: none; }
  .rsn { width: 62px; flex: none; text-align: right; font-size: 11px; font-weight: 600; opacity: 0.85; white-space: nowrap; }
  .rsb { position: relative; flex: 1 1 auto; height: 10px; border-radius: 3px; background: var(--track); }
  .rsb i { position: absolute; top: 0; bottom: 0; background: var(--ink); border-radius: 2px; }
  .rsb em { position: absolute; font-style: normal; font-size: 10.5px; font-weight: 600; line-height: 1; opacity: 0.85; transform: translateX(-50%); white-space: nowrap; }
  .rsb em.up { bottom: 13px; }
  .rsb em.dn { top: 13px; }
  .rsb em.l { transform: none; }
  .ecap.rcap { flex: none; margin: 14px 0 0 70px; }
  .det.hdet { display: flex; flex-direction: column; }
  .det.hdet > * { flex: none; }
  .det.hdet > .dweek { flex: 1 1 auto; }
  .dweek { display: flex; flex-direction: column; gap: 6px; width: 100%; margin: 4px 0 6px; text-align: left; color: inherit; }
  .dws { display: flex; align-items: center; gap: 8px; flex: 1 1 auto; min-height: 12px; max-height: 34px; }
  .dwn { width: 40px; flex: none; font-size: 11px; font-weight: 600; opacity: 0.85; white-space: nowrap; }
  .dwb { position: relative; flex: 1 1 auto; align-self: stretch; min-height: 10px; border-radius: 4px; background: var(--track); }
  .dwb i.hot { outline: 2px solid var(--ink); outline-offset: 2px; }
  .dtip { position: absolute; top: -8px; z-index: 3; pointer-events: none; padding: 6px 10px; border-radius: 12px; background: var(--ink); color: var(--hground, var(--bg)); font-size: 14px; font-weight: 700; line-height: 1.25; white-space: nowrap; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35); }
  .dtip small { display: block; font-size: 12px; font-weight: 500; opacity: 0.8; }
  .dwb i { position: absolute; top: 0; bottom: 0; min-width: 2px; background: var(--ink); border-radius: 3px; }
  .ecap.dwcap { flex: none; margin: 2px 0 0 48px; }
  .cmap .place, .figs .fig { position: relative; }
  .cspk { position: absolute; pointer-events: none; font-style: normal; }
  .cspk svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .cspk path { fill: none; stroke: currentColor; stroke-opacity: 0.45; stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .crng { position: absolute; pointer-events: none; font-size: 12px; font-weight: 600; line-height: 1; opacity: 0.75; white-space: nowrap; }
  .cspk.rsp { left: 12px; right: 14px; top: 38px; bottom: 58px; }
  .crng.rsp { right: 14px; top: 12px; }
  .cspk.fsp { right: 16px; width: 34%; top: 30px; bottom: 14px; }
  .crng.fsp { right: 16px; top: 12px; }
  .cwk { position: absolute; right: 16px; top: 12px; bottom: 12px; display: flex; align-items: flex-end; gap: 4px; pointer-events: none; }
  .cwk i { display: block; width: 7px; border-radius: 2px 2px 1px 1px; background: currentColor; opacity: 0.45; }
  .cwk i.today { opacity: 1; }
  .stage .dws { max-height: 80px; }
  .stage .dwn { font-size: 12px; }
  .kp .cdet.ran .wb { min-height: 26px; }
  .kz .cdet.ran .wb, .kf .cdet.ran .wb { min-height: 18px; }
  .kz .cdet.ran > .week, .kf .cdet.ran > .week { padding-top: 4px; }
  .kz .rstrip, .kf .rstrip { margin-top: 15px; }
  .kz .ecap.rcap, .kf .ecap.rcap { margin-top: 12px; }
  .hmap.cpt { flex: none; }
  .ptitle { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding-bottom: 6px; font-size: 17px; }
  .ptitle b:last-child { text-align: right; }
  .row { display: grid; grid-template-columns: minmax(0, 118px) minmax(24px, 1fr) auto 8px; align-items: center; gap: 10px; width: 100%; min-height: 44px; text-align: left; border-top: 1px solid var(--track); }
  .row.line { grid-template-columns: minmax(0, 1fr) auto; }
  .row.nb { grid-template-columns: minmax(0, 1fr) auto 8px; }
  .row:active { background: var(--track); }
  .row.act .rv { font-weight: 700; }
  .hmap { --t: 44px; --r: 12px; container-type: inline-size; display: flex; flex-direction: column; gap: 6px; flex: 1 0 auto; }
  .floor { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 18px; background: var(--panel); flex-basis: auto; flex-shrink: 0; }
  .place { display: grid; grid-template: minmax(calc(var(--t) + 20px), 1fr) / minmax(0, 1fr); min-width: 0; border-radius: 14px; background: var(--track); }
  .place > * { grid-area: 1 / 1; }
  .pname { font-size: 13px; font-weight: 600; line-height: 16px; opacity: 0.92; padding: 4px 9px 0; align-self: start; justify-self: start; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .things { display: flex; flex-wrap: wrap-reverse; justify-content: flex-end; align-self: end; }
  .spot { width: var(--t); height: var(--t); border-radius: var(--r); display: grid; place-items: center; color: var(--ink); transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .spot.inv { background: var(--ink); color: var(--bg); }
  .spot.none { box-shadow: inset 0 0 0 2px var(--track); }
  .spot.none .glyph { opacity: 0.5; }
  .spot:active { transform: scale(0.94); transition-duration: 80ms; }
  .glyph { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
  .glyph .solid { fill: currentColor; }
  .stage .hmap { --t: 56px; --r: 14px; gap: 10px; }
  .stage .floor { gap: 6px; padding: 6px; border-radius: 20px; }
  .stage .place { padding: 2px; border-radius: 16px; }
  .stage .glyph { width: 32px; height: 32px; stroke-width: 1.6; }
  .stage .pname { font-size: 15px; line-height: 20px; padding: 4px 8px 0; }
  @container (min-width: 700px) { .floor .place { --t: 64px; --r: 16px; } .floor .glyph { width: 34px; height: 34px; } }
  .wall .hmap { --t: 56px; }
  .stage.o-house, .tile.t-house.open { background: var(--hground); }
  :is(.o-house, .t-house.open) .floor { background: transparent; }
  :is(.o-house, .t-house.open) .place { background-color: var(--room); background-image: var(--lamp, none); }
  :is(.o-house, .t-house.open) .f-upstairs { --room: var(--room-up); }
  :is(.o-house, .t-house.open) .f-main { --room: var(--room-main); }
  :is(.o-house, .t-house.open) .f-basement { --room: var(--room-down); }
  .hmap { position: relative; }
  .dimmer { position: absolute; z-index: 6; width: 76px; height: 220px; margin: -110px 0 0 -38px; border-radius: 24px; overflow: hidden; touch-action: none; cursor: ns-resize; background: color-mix(in oklab, var(--room, var(--panel)) 75%, black); box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.14); }
  .dimmer i { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(#ffe3b0, #ffc46e); }
  .dimmer b { position: absolute; top: 12px; left: 0; right: 0; text-align: center; font-size: 16px; font-weight: 700; color: var(--ink); }
  .dimmer b.on { color: #3a2410; }
  .dimmer:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
  :is(.o-house, .t-house.open) .place.open { box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--ink) 70%, transparent); }
  :is(.o-house, .t-house.open) .place.red { box-shadow: inset 0 0 0 2px var(--redink); background-image: radial-gradient(130% 150% at 50% 100%, rgba(232, 86, 70, 0.5), rgba(232, 86, 70, 0.12) 55%, transparent 80%), var(--lamp, none); }
  :is(.o-house, .t-house.open) .spot { color: color-mix(in oklab, var(--ink) 50%, transparent); }
  :is(.o-house, .t-house.open) .spot.act, :is(.o-house, .t-house.open) .spot.inv { background: none; color: var(--ink); }
  :is(.o-house, .t-house.open) .spot.k-light.act { color: var(--lampink); }
  :is(.o-house, .t-house.open) .place.red .spot.act:is(.k-door, .k-window) { color: var(--redink); }
  :is(.o-house, .t-house.open) .spot.out, :is(.o-house, .t-house.open) .spot.none { box-shadow: none; color: color-mix(in oklab, var(--ink) 30%, transparent); }
  :is(.o-house, .t-house.open) .spot.out svg, :is(.o-house, .t-house.open) .spot.none .glyph { opacity: 1; }
  .figs.row2 { grid-template-columns: repeat(2, minmax(0, 1fr)); flex: none; }
  .zones { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; flex: none; }
  .zone { display: flex; flex-direction: column; gap: 2px; padding: 6px 6px 6px; border-radius: 18px; background: var(--panel); min-width: 0; }
  .zone .zn { font-size: 13px; font-weight: 600; padding: 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zone .stepper { justify-content: space-between; }
  .zone .zv { height: 44px; border-radius: 999px; background: var(--track); font-size: 15px; font-weight: 600; }
  .odd { flex: none; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; padding: 0 4px; }
  .cmap .place { grid-template: minmax(60px, 1fr) / minmax(0, 1fr); text-align: left; color: var(--ink); transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .cmap .place:active { transform: scale(0.97); transition-duration: 80ms; }
  .place.inv { background: var(--ink); color: var(--bg); }
  .temp { align-self: end; justify-self: end; padding: 0 10px 9px; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }
  .room.none .temp { font-size: 13px; font-weight: 600; line-height: 16px; opacity: 0.92; }
  .stage .temp { font-size: 30px; padding: 0 12px 11px; }
  .stage .room.none .temp { font-size: 15px; line-height: 20px; }
  @container (min-width: 700px) { .cmap .temp { font-size: 36px; } }

  .tile.t-music.open { padding: 14px; gap: 8px; }
  .mhrow { position: relative; flex: none; min-height: 22px; display: flex; align-items: center; }
  .mhead { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 22px; text-align: left; font-size: 13px; font-weight: 600; }
  .mhead::after { content: ""; position: absolute; inset: -14px -14px -8px; }
  .mhead .name { opacity: 0.92; }
  .mtrouble { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .mu { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 5px; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  .mcards { flex: 1 0 auto; }
  .mlist, .mcol { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .mcols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; align-items: start; }
  .mcol { gap: 8px; }
  .mcard { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 5px 10px; border-radius: 16px; background: var(--panel); transition: background-color 250ms ease; }
  .mcard.playing { background: var(--track); }
  .mcard.mk { box-shadow: inset 0 0 0 2px var(--ink); }
  .chit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
  .chit:focus-visible { outline-offset: -4px; }
  .mcard > :not(.chit) { position: relative; z-index: 1; pointer-events: none; }
  .mcard button:not(.chit), .mcard input { pointer-events: auto; }
  .mtop { display: flex; align-items: center; gap: 8px; min-height: 40px; }
  .mchead { flex: 1; min-width: 0; display: flex; align-items: center; gap: 9px; }
  .mart { position: relative; width: 36px; height: 36px; border-radius: 9px; overflow: hidden; display: grid; place-items: center; flex: none; background: var(--track); }
  .mart .glyph { width: 18px; height: 18px; opacity: 0.85; }
  .mart img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mct { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.15; }
  .mct b { font-size: 15px; font-weight: 700; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
  .mct i { font-style: normal; font-size: 12px; opacity: 0.92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mtop.np .mprev, .mtop.na .mart { display: none; }
  .mpp, .mib { position: relative; display: grid; place-items: center; flex: none; border-radius: 50%; transition: transform 140ms ease-out; }
  .mpp { width: 40px; height: 40px; background: var(--ink); color: var(--bg); }
  .mib { width: 36px; height: 36px; background: var(--track); }
  .mpp .glyph { width: 20px; height: 20px; }
  .mib .glyph { width: 18px; height: 18px; }
  .mpp::after { content: ""; position: absolute; inset: -2px; }
  .mib::after { content: ""; position: absolute; inset: -4px; }
  .mpp:active, .mib:active, .mchip:active, .mf:active, .mmute:active { transform: scale(0.94); transition-duration: 80ms; }
  .mmoon { touch-action: none; -webkit-touch-callout: none; }
  .mmoon.set { background: var(--ink); color: var(--bg); font-size: 14px; font-weight: 800; letter-spacing: -0.02em; }
  .mmoon.set.long { font-size: 12px; }
  .mmoon.hm { z-index: 1; width: auto; min-width: 36px; border-radius: 999px; margin-block: -7px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
  .mmoon.hm.set { padding: 0 12px 0 10px; }
  .mmoon.hm::after { inset: -4px; }
  .mzz { position: absolute; right: -3px; top: -3px; width: 18px; height: 18px; border-radius: 50%; background: var(--bg); color: var(--ink); display: grid; place-items: center; box-shadow: 0 0 0 2px var(--ink); }
  .mpp .mzz .glyph { width: 11px; height: 11px; }
  .mchips { display: flex; flex-wrap: wrap; gap: 4px 5px; min-width: 0; }
  .mchip { position: relative; flex: none; min-height: 36px; padding: 0 10px; border-radius: 999px; background: var(--track); font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .mchip::after { content: ""; position: absolute; inset: -4px 0; }
  .mrrow .mchip, .mchead > .mchip { flex: 0 0 98px; padding: 0 4px; text-align: center; overflow: hidden; text-overflow: ellipsis; }
  .mchip.lent { background: var(--ink); color: var(--bg); }
  .mchip .glyph { width: 14px; height: 14px; margin-left: 3px; vertical-align: -2px; }
  .mchip.none { background: none; box-shadow: inset 0 0 0 2px var(--track); }
  .mchip.none.asked { box-shadow: inset 0 0 0 2px var(--ink); }
  .t-music.open, .stage.o-music { touch-action: pan-y; }
  .mchip { touch-action: none; cursor: grab; }
  .mchip.lift, .mcard.lift > :not(.chit) { opacity: 0.3; }
  .mcard .chit { touch-action: none; cursor: grab; }
  .mghost > span { overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .mu .mf:not(.mdots) { touch-action: none; }
  .mf.lift { opacity: 0.3; }
  .mf.gone { opacity: 0.4; }
  .mghost.f { border-radius: 10px; }
  .mu.dragging, .mu.dragging * { cursor: grabbing; }
  .mcard.target { outline: 2px dashed var(--ink); outline-offset: 2px; }
  .qscrim { position: absolute; inset: 0; z-index: 6; background: rgba(0, 0, 0, 0.55); }
  .qwin { position: absolute; z-index: 7; inset: 0; display: flex; flex-direction: column; overflow: hidden; border-radius: 22px; background: var(--bg); color: var(--ink); }
  .hearth.rail .qwin { top: 24px; bottom: 24px; width: min(600px, 100% - 48px); left: calc((100% - min(600px, 100% - 48px)) / 2); right: auto; box-shadow: 0 18px 60px rgba(0, 0, 0, 0.6), inset 0 0 0 2px var(--ink); }
  .qhead { flex: none; display: flex; align-items: center; height: 56px; padding: 0 18px; }
  .qwin:focus { outline: none; }
  .qhead b { flex: 1; min-width: 0; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qx .glyph, .qgrip .glyph { width: 20px; height: 20px; }
  .ql { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 8px 8px; display: flex; flex-direction: column; gap: 4px; touch-action: pan-y; scrollbar-width: thin; scrollbar-color: var(--track) transparent; }
  .qr { position: relative; flex: none; display: flex; align-items: center; height: 52px; min-width: 0; border-radius: 12px; background: var(--track); transition: opacity 200ms ease, height 220ms ease, margin 220ms ease; }
  .qr.past { opacity: 0.55; }
  .qr.gone { opacity: 0.4; }
  .qr.out { height: 0; margin-top: -4px; opacity: 0; overflow: hidden; }
  .qr.pend { box-shadow: inset 0 0 0 2px var(--ink); }
  .qr.moving { transition: transform 160ms ease; }
  .qr.lifted { transition: none; z-index: 4; opacity: 1; background: color-mix(in oklab, var(--bg) 78%, var(--ink)); box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5); cursor: grabbing; }
  .qgrip { flex: 0 0 44px; align-self: stretch; display: grid; place-items: center; opacity: 0.55; touch-action: none; cursor: grab; }
  .qplay { flex: 1; min-width: 0; align-self: stretch; display: flex; flex-direction: column; justify-content: center; gap: 1px; text-align: left; border-radius: 12px; }
  .qr:not(:has(.qgrip)) .qplay { padding-left: 14px; }
  .qr b { font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qr i { font-style: normal; font-size: 12.5px; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qx { flex: 0 0 48px; align-self: stretch; display: grid; place-items: center; border-radius: 12px; opacity: 0.7; }
  .qr.gone .qx { opacity: 1; }
  .qr.now { height: 72px; gap: 12px; padding: 0 12px 0 8px; background: var(--ink); color: var(--bg); position: sticky; top: 0; bottom: 8px; z-index: 3; box-shadow: 0 0 0 4px var(--bg); }
  .qr.now .mart { width: 56px; height: 56px; }
  .qtx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .qr.now b { font-size: 17px; }
  .qr.now i { font-size: 13.5px; }
  .qr.now .mpp { width: 48px; height: 48px; background: var(--bg); color: var(--ink); }
  .qr.now button:focus-visible { outline-color: var(--bg); }
  .mghost { position: absolute; z-index: 6; pointer-events: none; display: grid; place-items: center; padding: 0 10px; border-radius: 999px; background: var(--gi, #fff); color: var(--gb, #000); font-size: 12.5px; font-weight: 600; white-space: nowrap; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45); }
  .mmenu { position: absolute; z-index: 8; left: 0; top: 0; display: flex; flex-direction: column; min-width: 172px; padding: 4px; border-radius: 14px; background: #f3f4f6; color: #15181d; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45); }
  .mmenu button { min-height: 44px; padding: 0 12px; border-radius: 10px; text-align: left; font-size: 14px; font-weight: 600; white-space: nowrap; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; max-width: min(360px, 86vw); }
  .mmenu button > * { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .mmenu button small { font-size: 12px; font-weight: 500; opacity: 0.75; margin-top: 1px; }
  .mmenu button.on, .mmenu button.on:hover { background: #15181d; color: #f3f4f6; }
  .mmenu button:has(small) { padding: 6px 12px; }
  .mmenu button.sep { position: relative; margin-top: 7px; }
  .mmenu button.sep::before { content: ""; position: absolute; left: 12px; right: 12px; top: -4px; border-top: 1px solid rgba(0, 0, 0, 0.16); }
  .mmenu button:hover, .mmenu button.hot { background: rgba(0, 0, 0, 0.1); }
  .mmenu button:focus-visible { outline: 3px solid #15181d; outline-offset: -3px; }
  .mhead { padding: 8px 12px 4px; font-size: 12px; font-weight: 600; opacity: 0.7; max-width: min(360px, 86vw); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tz { position: relative; z-index: 1; pointer-events: none; display: flex; flex-direction: column; gap: 4px; min-height: 0; overflow: hidden; margin-top: auto; }
  .tz > div { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 4px; border-radius: 12px; flex: none; pointer-events: auto; cursor: pointer; }
  .tz > div.on { box-shadow: inset 0 0 0 2px var(--ink); }
  .tz > div.paused { opacity: 0.72; }
  .zc { position: relative; width: 38px; height: 38px; border-radius: 8px; overflow: hidden; flex: none; background: var(--track); }
  .zc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .zw { display: flex; flex-direction: column; min-width: 0; }
  .zw b, .zw small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zw b { font-size: 15px; }
  .zw small { font-size: 13px; opacity: 0.9; }
  .tzq { margin: 0; font-size: 15px; font-weight: 600; opacity: 0.9; }
  .tmore { font-size: 13px; opacity: 0.85; }
  .tm { position: relative; z-index: 1; pointer-events: none; flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 4px; }
  .tmr { display: flex; align-items: center; gap: 10px; min-width: 0; flex: none; padding: 2px 4px; margin: 0 -4px; border-radius: 12px; pointer-events: auto; cursor: pointer; }
  .tmr:active, .tz > div:active { background: var(--track); }
  .tmr:focus-visible, .tz > div:focus-visible { outline: 3px solid var(--ink); outline-offset: -3px; }
  .tmr:first-child { margin-top: auto; }
  .tmr[hidden] { display: none; }
  .tmr.on { box-shadow: inset 0 0 0 2px var(--ink); }
  .tmr.paused .zc, .tmr.paused .zw { opacity: 0.72; }
  .tmr .zw { flex: 1; }
  .tmr .zw b { font-size: 16px; }
  .tmr .mpp { pointer-events: auto; width: 44px; height: 44px; }
  .tm.n2 .zc { width: 46px; height: 46px; border-radius: 10px; }
  .tm.n2 .zw b { font-size: 18px; }
  .tm.n3 .zc { width: 36px; height: 36px; }
  .tm.n3 .mpp { width: 40px; height: 40px; }
  .tm.n3 .tmr { padding: 0 4px; }
  .tm.tight { gap: 2px; }
  .tm.tight .tmr { gap: 8px; padding: 0 4px; }
  .tm.tight .zc { width: 28px; height: 28px; border-radius: 6px; }
  .tm.tight .zw { flex-direction: row; align-items: baseline; gap: 6px; }
  .tm.tight .zw b { font-size: 14px; flex: 0 1 auto; }
  .tm.tight .zw small { flex: 1 1 0; min-width: 0; font-size: 12px; }
  .tm.tight .mpp { width: 30px; height: 30px; }
  .tm.tight .mpp::after { inset: -4px -6px; }
  .tm.tight .mpp .glyph { width: 16px; height: 16px; }
  .tz.tight { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 2px 6px; }
  .tz.tight > div { gap: 6px; padding: 1px 2px; border-radius: 7px; }
  .tz.tight .zc { width: 20px; height: 20px; border-radius: 5px; }
  .tz.tight .zw b { font-size: 13px; }
  .tz.tight .zw small { display: none; }
  .tile.open.pinching { box-shadow: inset 0 0 0 2px var(--ink); }
  .mvl, .mrrow { display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 12.5px; font-weight: 600; }
  .mrrow { min-height: 36px; }
  .mvl .glyph { width: 18px; height: 18px; opacity: 0.85; flex: none; }
  .mmute { position: relative; display: grid; place-items: center; flex: none; width: 18px; height: 18px; padding: 0; border-radius: 50%; color: inherit; }
  .mmute::after { content: ""; position: absolute; inset: -13px; }
  .mmute.on .glyph { opacity: 1; }
  .mmute.pend { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
  .mvs.muted { opacity: 0.45; }
  .mvn { flex: none; max-width: 40%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mvn.w { display: grid; grid-template-columns: minmax(0, 1fr); }
  .mvn.w > * { grid-area: 1 / 1; font: inherit; overflow: hidden; text-overflow: ellipsis; }
  .mvn.w > i { visibility: hidden; }
  .mvs { flex: 1; min-width: 0; height: 28px; margin: 0; accent-color: var(--ink); cursor: pointer; }
  .mvs:disabled { opacity: 0.4; cursor: default; }
  .mvs.pend { outline: 2px solid var(--ink); outline-offset: 2px; border-radius: 999px; }
  .mfb { flex: none; border-radius: 16px; padding: 6px; box-shadow: inset 0 0 0 2px var(--ink); }
  .mfb.all { position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; background: linear-gradient(var(--panel), var(--panel)), var(--bg); }
  .mu.more > .mfb:not(.all) { visibility: hidden; }
  .mfg { display: grid; grid-template-columns: repeat(var(--fc, 3), minmax(0, 1fr)); gap: 5px; }
  .mf { position: relative; display: flex; align-items: center; min-width: 0; min-height: 38px; padding: 4px 8px; border-radius: 10px; background: var(--track); text-align: left; font-size: 12px; font-weight: 600; line-height: 1.15; transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .mf::after { content: ""; position: absolute; inset: -3px -2px; }
  .mf span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: break-word; }
  .mf.on { background: var(--ink); color: var(--bg); }
  .mf.mdots { justify-content: center; }
  .mf.mdots .glyph { width: 26px; height: 26px; }
  .mf.new { animation: hearth-in 200ms ease-out both; }
  .mfb.hid { padding: 4px; }
  .mshow { width: 100%; min-height: 44px; border-radius: 12px; background: var(--track); font-size: 14px; font-weight: 600; }
  .stage.eopen.o-music { padding: 14px; }
  .stage .mcard { padding: 8px 12px; gap: 5px; }
  .stage .mct b { font-size: 17px; }
  .stage .mchip { font-size: 13px; }
  .stage .mrrow .mchip { flex: 0 0 112px; }
  .stage .mf { min-height: 42px; font-size: 13px; }
  .stage .mu.gl .mcard, .stage .mu.gx .mcard { padding: 10px 14px; gap: 8px; }
  .stage .mu.gl .mtop, .stage .mu.gx .mtop { display: grid; grid-template-columns: auto auto auto auto auto auto minmax(0, 1fr); grid-template-rows: 1fr auto; column-gap: 10px; row-gap: 6px; align-items: start; }
  .stage .mu.gl .mchead, .stage .mu.gx .mchead { display: contents; }
  .stage .mu.gl .mart, .stage .mu.gx .mart { grid-column: 1; grid-row: 1 / 3; margin-right: 4px; }
  .stage .mu.gl .mct, .stage .mu.gx .mct { grid-column: 2 / -1; grid-row: 1; }
  .stage .mu.gl .mtop > button, .stage .mu.gx .mtop > button { grid-row: 2; align-self: end; }
  .stage .mu.gl .mart { width: 84px; height: 84px; border-radius: 12px; }
  .stage .mu.gl .mct b { font-size: 20px; }
  .stage .mu.gl .mct i { font-size: 14px; }
  .stage .mu.gl .mpp { width: 48px; height: 48px; }
  .stage .mu.gl .mib { width: 42px; height: 42px; }
  .stage .mu.gl .mrrow, .stage .mu.gl .mvl { min-height: 44px; }
  .stage .mu.gl .mchip { min-height: 40px; font-size: 14px; }
  .stage .mu.gl .mf { min-height: 50px; font-size: 14px; }
  .stage .mu.gx .mart { width: 116px; height: 116px; border-radius: 14px; }
  .stage .mu.gx .mart .glyph { width: 32px; height: 32px; }
  .stage .mu.gx .mct b { font-size: 24px; }
  .stage .mu.gx .mct i { font-size: 15px; }
  .stage .mu.gx .mpp { width: 56px; height: 56px; }
  .stage .mu.gx .mpp .glyph { width: 24px; height: 24px; }
  .stage .mu.gx .mib { width: 46px; height: 46px; }
  .stage .mu.gx .mrrow, .stage .mu.gx .mvl { min-height: 52px; }
  .stage .mu.gx .mrrow .mchip { flex-basis: 128px; }
  .stage .mu.gx .mchip { min-height: 46px; font-size: 15px; }
  .stage .mu.gx .mf { min-height: 58px; font-size: 15px; }

  .spot.pend, .chip.pend, .play.pend, .mpp.pend, .mib.pend, .mchip.pend { box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--ink); }
  .mf.msearch { justify-content: center; }
  .mf.msearch .glyph { width: 20px; height: 20px; }
  .mpad { min-height: 38px; }
  .msr { position: absolute; left: 0; right: 0; top: 0; z-index: 5; border-radius: 16px; padding: 6px; display: flex; flex-direction: column; gap: 6px; box-shadow: inset 0 0 0 2px var(--ink); background: linear-gradient(var(--panel), var(--panel)), var(--bg); }
  .msf { flex: none; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 12px; background: var(--track); }
  .msf > .glyph { width: 18px; height: 18px; flex: none; }
  .msq { flex: 1; min-width: 24px; height: 44px; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 16px; font-weight: 600; }
  .msl { flex: 1; min-height: 0; overflow: hidden; display: grid; grid-template-columns: repeat(var(--fc, 2), minmax(0, 1fr)); gap: 5px; align-content: start; }
  .mkind { grid-column: 1 / -1; height: 20px; padding: 0 4px; font-size: 12px; font-weight: 700; line-height: 20px; opacity: 0.8; }
  .mu .msl .mf.mkind, .hearth.wall .msl .mf.mkind { justify-self: start; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 2px; height: 20px; min-height: 20px; padding: 0 2px 0 4px; border-radius: 8px; background: none; color: inherit; opacity: 0.85; }
  .mf.mkind .glyph { width: 14px; height: 14px; }
  .mtok { display: inline-flex; align-items: center; gap: 2px; height: 30px; max-width: 150px; min-width: 0; flex: 0 1 auto; padding: 0 2px 0 10px; border-radius: 999px; background: var(--ink); color: var(--bg); font-size: 13px; font-weight: 700; }
  .mtok span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mtok button { position: relative; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 50%; flex: none; }
  .mtok button::after { content: ""; position: absolute; inset: -8px -4px; }
  .mtok .glyph { width: 14px; height: 14px; }
  .msf { transition: box-shadow 150ms ease; }
  .msf.over { box-shadow: inset 0 0 0 2px var(--ink); }
  .msl.busy { opacity: 0.55; transition: opacity 200ms ease 150ms; }
  .mpast { display: flex; align-items: center; gap: 8px; height: 44px; min-width: 0; padding: 0 10px; border-radius: 10px; background: var(--track); font-size: 13px; font-weight: 600; text-align: left; }
  .mpast .glyph { width: 16px; height: 16px; flex: none; opacity: 0.75; }
  .mpast span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .msnone { grid-column: 1 / -1; padding: 6px 4px; font-size: 13px; font-weight: 600; opacity: 0.85; }
  .msl.lib { display: flex; }
  .mlib { flex: 1; min-width: 0; min-height: 0; display: flex; gap: 5px; }
  .mlsc { flex: 1; min-width: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
  .mlsc::-webkit-scrollbar { display: none; }
  .mlsp { position: relative; }
  .mlwin { position: absolute; left: 0; right: 0; display: grid; grid-template-columns: repeat(var(--fc, 2), minmax(0, 1fr)); gap: 5px; }
  .mu .mlsc .mf.mres { touch-action: pan-y; }
  .mrail { flex: none; width: 24px; display: flex; flex-direction: column; padding: 3px 0; border-radius: 12px; background: var(--track); touch-action: none; -webkit-user-select: none; user-select: none; cursor: pointer; }
  .mrail button { flex: 1; min-height: 0; display: grid; place-items: center; margin: 0 2px; border-radius: 8px; font-size: 10.5px; font-weight: 800; line-height: 1; }
  .mrail button.no { opacity: 0.35; }
  .mrail button.on { background: var(--ink); color: var(--bg); }
  .mu .mf.mres { height: 52px; min-height: 52px; padding: 5px 8px 5px 5px; gap: 8px; }
  .mf .mrc { position: relative; width: 42px; height: 42px; border-radius: 7px; overflow: hidden; display: grid; place-items: center; flex: none; background: var(--track); }
  .mf .mrc.round { border-radius: 50%; }
  .mrc .glyph { width: 18px; height: 18px; opacity: 0.7; }
  .mrc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mf .mrt { display: flex; flex-direction: column; gap: 1px; min-width: 0; line-height: 1.2; }
  .mrt b, .mrt i { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mrt b { font-size: 13px; font-weight: 700; }
  .mrt i { font-style: normal; font-size: 11.5px; opacity: 0.85; }
  .mf.pend, .fav.pend { box-shadow: inset 0 0 0 2px var(--ink); }
  .mf.on.pend { box-shadow: inset 0 0 0 2px var(--bg); }
  .row.pend .rv { border-radius: 999px; padding: 2px 10px; margin: -2px -10px -2px 0; box-shadow: inset 0 0 0 2px var(--ink); }
  .row.line:active, div.row:active { background: none; }
  .rn { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rbar { display: block; height: 8px; border-radius: 4px; overflow: hidden; }
  .rbar i { display: block; height: 100%; border-radius: 4px; background: var(--ink); }
  .rv { text-align: right; white-space: nowrap; }
  .chev { font-weight: 700; }
  .back { display: flex; align-items: center; height: 44px; margin: -10px 0 0 -4px; }
  .back span { display: flex; align-items: center; height: 30px; padding: 0 12px; border-radius: 999px; font-weight: 600; font-size: 13px; background: var(--track); }

  .chart { position: relative; display: block; width: 100%; height: 120px; margin: 4px 0 8px; text-align: left; }
  .chart svg { position: absolute; left: 0; right: 0; top: 0; width: 100%; height: 96px; overflow: visible; }
  .chart path { fill: none; vector-effect: non-scaling-stroke; }
  .chart .ln { stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .chart .grid { stroke: var(--track); stroke-width: 1; }
  .ctop { position: absolute; top: 8px; left: 0; font-size: 12px; opacity: 0.92; z-index: 1; }
  .cmsg { position: absolute; left: 0; right: 0; top: 0; height: 96px; display: grid; place-items: center; font-size: 13px; opacity: 0.92; border-radius: 12px; background: var(--track); }
  .clow { position: absolute; top: 80px; left: 0; font-size: 12px; opacity: 0.92; z-index: 1; }

  .strip { position: relative; display: block; width: 100%; height: 48px; margin: 4px 0 8px; text-align: left; }
  .sbar { position: absolute; left: 0; right: 0; top: 0; height: 24px; border-radius: 6px; overflow: hidden; background: var(--track); }
  .sbar svg { display: block; width: 100%; height: 100%; }
  .sbar rect { fill: var(--ink); }
  .smsg { position: absolute; inset: 0; display: grid; place-items: center; font-size: 12px; opacity: 0.92; }
  .caxis { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; font-size: 12px; opacity: 0.92; }

  .eview.s-cost .fig.cost .wk, .eview.s-peak .fig.pk .wk { visibility: hidden; }
  .psum { margin: 2px 0 4px; font-size: 13px; line-height: 1.35; white-space: normal; flex: none; }
  .stage .psum { font-size: 15px; }
  .pdet > .ech.pm { flex: 1 1 auto; min-height: 0; }
  .pdet > .ech.pm .pmw { flex: 1 1 auto; height: auto; min-height: 64px; }
  .pdet > .ech.pm .pstrip { flex: none; }
  .pwords { flex: none; min-height: 62px; }
  .stage .pwords { min-height: 72px; }
  .pkw { flex: none; padding: 6px 0 2px; }
  .pkw .wd { gap: 3px; }
  .pkw .wd:disabled { cursor: default; }
  .pkw .wb { position: relative; height: 58px; margin-top: 15px; }
  .stage .pkw .wb { height: 104px; margin-top: 18px; }
  .pkw .wb i { position: absolute; bottom: 0; left: 50%; width: 60%; max-width: 24px; transform: translateX(-50%); border-radius: 3px 3px 0 0; }
  .pkw .pt { left: 50% !important; right: auto !important; width: 70%; max-width: 34px; transform: translateX(-50%); }
  .pkw .wv { position: absolute; left: -4px; right: -4px; text-align: center; font-size: 11px; line-height: 1.2; }
  .stage .pkw .wv { font-size: 12px; }
  .pkw .pt { position: absolute; left: 8%; right: 8%; height: 0; border-top: 2px solid var(--redink); }
  .pkw .wd.fc .wb i { background: none; box-shadow: inset 0 0 0 1.5px var(--ink); opacity: 0.9; }
  .pkw .wd.bad .wb i { background: var(--redink); }
  .pkw .wd.on .wv { font-weight: 700; }
  .eview.cpt > .pdet > .pkw { flex: none; max-height: none; }
  .eview.cpt > .pdet > .pkw .wb { flex: none; height: 46px; min-height: 0; }
  .stage .eview.cpt > .pdet > .pkw .wb { height: 104px; }
  .eview.cpt > .pdet > .ech.pm .pmw { min-height: 86px; }
  .stage .eview.cpt > .pdet > .ech.pm .pmw { min-height: 150px; }
  .kz .eview.cpt > .pdet > .ech.pm .pmw { min-height: 60px; }
  .kq .eview.cpt > .pdet > .ech.pm .pstrip { display: none; }
  .kq .eview.cpt > .pdet > .ech.pm .pmw { min-height: 52px; }
  .kq .eview.cpt > .pdet > .pkw .wb { height: 34px; }
  .eview.cpt > .pdet { overflow-y: auto; }
  .pkw .wl { white-space: nowrap; line-height: 1.15; }
  .stack .pkw .wl { font-size: 11px; }
  .stack .pkw .wl > span { display: block; min-height: 1.15em; }
  .edet { display: flex; flex-direction: column; gap: 6px; padding: 8px 12px 10px; font-size: 13px; }
  .ech { position: relative; display: block; width: 100%; padding-left: 40px; text-align: left; flex: none; font-size: 13px; }
  .pu { position: absolute; left: -40px; width: 35px; text-align: right; font-size: 10.5px; line-height: 1; opacity: 0.85; font-variant-numeric: tabular-nums; }
  .pmsg { position: absolute; inset: 0; display: grid; place-items: center; font-size: 12px; opacity: 0.9; }
  .pstrip { position: relative; display: block; height: 17px; margin-top: 3px; }
  .pstrip .pu { top: 3px; }
  .pstrip i { position: absolute; top: 0; bottom: 0; border-radius: 3px; font-size: 10.5px; font-weight: 600; line-height: 17px; text-align: center; font-style: normal; overflow: hidden; white-space: nowrap; }
  .pstrip .lv0 { background: color-mix(in srgb, var(--ink) 12%, transparent); }
  .pstrip .lv1 { background: color-mix(in srgb, var(--ink) 22%, transparent); }
  .pstrip .lv2 { background: color-mix(in srgb, var(--ink) 40%, transparent); }
  .pnow { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 2px; background: var(--ink); }
  .ecap { position: relative; display: block; height: 15px; margin-top: 2px; font-size: 11px; }
  .ecap span { position: absolute; top: 0; opacity: 0.8; white-space: nowrap; transform: translateX(-50%); }
  .ecap span.l { transform: none; }
  .ecap span.r { transform: translateX(-100%); }
  .split { display: flex; height: 18px; gap: 2px; border-radius: 5px; overflow: hidden; flex: none; }
  .split i, .split .sl { display: block; min-width: 2px; height: 100%; padding: 0; background: var(--ink); }
  .elines { display: flex; flex-direction: column; flex: none; }
  .erow { display: flex; gap: 8px; align-items: center; width: 100%; min-height: 31px; border-bottom: 1px solid var(--track); text-align: left; font-size: 13px; font-variant-numeric: tabular-nums; }
  .erow .rn { flex: 1; }
  .erow .rq { min-width: 58px; text-align: right; white-space: nowrap; opacity: 0.85; }
  .erow .rv { min-width: 44px; font-weight: 700; }
  .erow .chev { width: 8px; text-align: right; opacity: 0.7; }
  .erow.on { font-weight: 700; }
  .erow.on .chev { display: inline-block; transform: rotate(90deg); }
  .erow.tap:active { background: var(--track); }
  .sw { flex: none; width: 10px; height: 10px; border-radius: 3px; background: var(--ink); }
  .pb { position: relative; flex: none; width: 64px; height: 6px; border-radius: 6px; overflow: hidden; background: var(--track); }
  .pb i { position: absolute; inset: 0 auto 0 0; border-radius: 6px; background: var(--ink); }
  .emore { display: block; padding: 6px 0 6px; }
  .enote { display: block; margin-top: 2px; font-size: 11.5px; opacity: 0.85; }
  .edet .week { padding: 2px 0 0; border-top: 0; gap: 3px; flex: none; }
  .edet .wd { gap: 2px; font-size: 10.5px; }
  .edet .wb { height: 40px; }
  .edet .wd.ahead .wb i { background: transparent; box-shadow: inset 0 0 0 1.5px var(--ink); opacity: 1; }
  .edet .wu { align-self: end; font-size: 10.5px; opacity: 0.8; }
  .stage .edet { gap: 8px; padding: 12px 18px 14px; }
  .stage .erow { min-height: 34px; font-size: 14px; }
  .stage .edet .wb { height: 64px; }
  .stage .edet .wd { font-size: 12px; }
  .kr .erow { min-height: 27px; }
  .kr .edet { gap: 4px; padding-top: 6px; padding-bottom: 6px; }
  .kr .edet .wb { height: 26px; }
  .kr .emore { padding: 2px 0 4px; }
  .kz .edet { gap: 3px; }
  .kp .det > .chart { height: 76px; }
  .kp .det > .chart svg, .kp .det > .chart .cmsg { height: 54px; }
  .kp .det > .chart .clow { top: 38px; }
  .kr .det > .row.line { min-height: 30px; }
  .kr .fc.pd .dy { padding: 4px 2px 5px; }
  .kr .fc.pd .wg { width: 18px; height: 18px; margin: 1px 0 0; }
  .kr .fc.pd .hi { font-size: 14px; }
  .kz .det > .chart { height: 62px; margin-bottom: 4px; }
  .kz .det > .chart svg, .kz .det > .chart .cmsg { height: 40px; }
  .kz .det > .chart .ctop { top: 0; }
  .kz .det > .chart .clow { top: 27px; }
  .kc .figs.row2 .fig { min-height: 44px; padding: 6px 12px; flex-direction: row; align-items: center; justify-content: space-between; gap: 8px; }
  .kc .figs.row2 .fig .big { font-size: 20px; }
  .kc .figs.row2 .fsky .wg { width: 22px; height: 22px; }
  .kc .figs.row2 .fig .note { font-size: 12px; text-align: right; }
  .kf .det.out { display: flex; flex-wrap: wrap; column-gap: 14px; align-content: flex-start; }
  .kf .det.out > * { flex: 1 0 100%; }
  .kf .det.out > .row.line { flex: 1 0 40%; }
  .kf .det.out > .chart:first-child { margin-top: 6px; }
  .kf .det.out.cdet { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); grid-auto-rows: auto; column-gap: 14px; }
  .kf .det.out.cdet > .ech, .kf .det.out.cdet > .fc { grid-column: 1 / -1; }
  .kf .det.out.cdet > .ech { margin-top: 6px; }
  .kf .cdet.ran > .week, .kf .cdet.ran > .rstrip, .kf .cdet.ran > .rcap { display: none; }
  .kf .fc.pd { margin-bottom: 4px; }
  .kf .fc.pd .dy { display: grid; grid-template-columns: auto auto; justify-content: center; column-gap: 4px; align-items: baseline; }
  .kf .fc.pd .d, .kf .fc.pd .wg, .kf .fc.pd .c { grid-column: 1 / -1; justify-self: center; }

  @media (prefers-reduced-motion: reduce) {
    .tile, .stack .tile, .ctl, .fav, .pill, .fig, .back, .mpp, .mib, .mchip, .mf, .mcard { transition: background-color 250ms ease, color 250ms ease; }
    .tile:has(> .hit:active), .ctl:active, .fav:active, .pill:active, .fig:active, .back:active, .mpp:active, .mib:active, .mchip:active, .mf:active { transform: none; }
    .mf.new { animation: none; }
    .pics img { transition: none; }
    .wx > .hwrap, .rmid, .rmid.hid { transition: none; }
  }

  .hearth.wall .row, .hearth.wall .erow, .hearth.wall .eview.cpt .pill, .hearth.wall .eview.cpt .etop .fig,
  .hearth.wall .mchip, .hearth.wall .mf, .hearth.wall .fav, .hearth.wall .mmenu button { min-height: 56px; }
`, ad = [
	"k1",
	"k2",
	"k3",
	"kp",
	"kr",
	"k4",
	"kz",
	"kf",
	"kq"
], od = 864e5, sd = 3e5, cd = (e) => "domain" in e && e.domain || "media_player", ld = (e) => e?.state === "playing", ud = (e) => e?.state === "paused" || e?.state === "idle";
function dd(e) {
	let t = /^(-?[\d.,]+) (\S+)$/.exec(e);
	return t ? D`<b>${t[1]} <small>${t[2]}</small></b>` : D`<b class="none">${e}</b>`;
}
function fd(e) {
	e.classList.add("fit");
	let t = 0;
	for (let n of e.children) t = Math.max(t, n.offsetTop + n.offsetHeight);
	let n = t + parseFloat(getComputedStyle(e).paddingBottom);
	return e.classList.remove("fit"), n;
}
function pd(e) {
	let t = 10 ** Math.floor(Math.log10(e));
	for (let n of [
		1,
		2,
		5,
		10
	]) if (n * t >= e) return n * t;
	return 10 * t;
}
var md = class extends Le {
	static styles = id;
	static properties = {
		hass: { attribute: !1 },
		_cfg: { state: !0 },
		_w: { state: !0 },
		_h: { state: !0 },
		_now: { state: !0 },
		_forecast: { state: !0 },
		_open: { state: !0 },
		_sel: { state: !0 },
		_row: { state: !0 },
		_eday: { state: !0 },
		_hist: { state: !0 },
		_log: { state: !0 },
		_pend: { state: !0 },
		_asked: { state: !0 },
		_vol: { state: !0 },
		_mark: { state: !0 },
		_mfavs: { state: !0 },
		_mf: { state: !0 },
		_drag: { state: !0 },
		_menu: { state: !0 },
		_rng: { state: !0 },
		_wday: { state: !0 },
		_ms: { state: !0 },
		_mq: { state: !0 }
	};
	_hourly = [];
	_g = null;
	_holdT;
	_menuFrom = null;
	_menuSeq = 0;
	_suppress = 0;
	_moves = [];
	_favIds = null;
	_favNext = null;
	_took = {};
	_mfavList = [];
	_mLevel = void 0;
	_mKeep = null;
	_flipOver = null;
	_mlast = [];
	_outside = !1;
	_pinchOn = !1;
	_p0 = 0;
	_pclose = !1;
	_markPrev = null;
	_markNow = null;
	_mmem = null;
	_mfSig = "";
	_mfSize = "";
	_mfProbe = null;
	_mfHold = null;
	_mModelSig = "";
	_mbox = {
		mu: 500,
		cell: 38
	};
	_focusDots = !1;
	_flip = null;
	_raw = [];
	_fcType = "daily";
	_ro;
	_tick;
	_unsub;
	_unsubH;
	_subFor = "";
	_frozen = !1;
	_inflight = /* @__PURE__ */ new Set();
	_focusHead = !1;
	_focusBack = !1;
	get _wide() {
		return this._w - 360 - 30 >= this._cfg.rail_min_stage;
	}
	get _tall() {
		return this._w >= 700 && (this._h ?? 0) >= this._w * 1.15;
	}
	get _rail() {
		return this._wide || this._tall;
	}
	_theme() {
		let e = this._cfg, t = e.theme === "dark" || e.theme === "auto" && this.hass?.themes?.darkMode !== !1;
		return zs(e.colors, t);
	}
	_call(e, t, n, r, i, a, o) {
		let s = o ?? ((e) => e?.state === a);
		this._run(e, t, a, [{
			domain: n,
			service: r,
			data: {
				entity_id: t,
				...i
			},
			done: (e) => s(e[t])
		}]);
	}
	_run(e, t, n, r) {
		if (!this.hass?.callService) return this._more(t);
		let i = this._pend[e];
		if (i && !i.failed) return;
		clearTimeout(i?.timer);
		let [a, ...o] = r;
		a && (this._pend = {
			...this._pend,
			[e]: {
				entity: t,
				want: n,
				failed: !1,
				timer: this._timer(e, a),
				done: a.done,
				steps: o
			}
		}, this._send(e, a));
	}
	_timer(e, t) {
		let n = this._cfg.waits;
		return window.setTimeout(() => this._fail(e), (n[cd(t)] ?? this._cfg.waits.media_player) * 1e3);
	}
	_send(e, t) {
		for (let n of [t.data, ...t.also ?? []]) this.hass?.callService?.(cd(t), t.service, n).then(() => {
			"call" in t && t.call && this._called(e, t);
		}).catch(() => {
			if (!("call" in t && t.call)) return this._fail(e);
			let n = Object.keys(this._took).find((t) => this._took[t].key === e);
			n && (this._took = {
				...this._took,
				[n]: {
					...this._took[n],
					back: { how: "pause" }
				}
			}), this._called(e, t);
		});
	}
	_called(e, t) {
		let n = this._pend[e];
		if (!n || n.failed || n.done !== t.done) return;
		clearTimeout(n.timer);
		let r = this.hass?.states ?? {}, i = [...n.steps ?? []];
		for (; i.length && !("call" in i[0] && i[0].call) && i[0].done(r);) i.shift();
		let [a, ...o] = i, s = { ...this._pend };
		a ? s[e] = {
			...n,
			done: a.done,
			steps: o,
			timer: this._timer(e, a)
		} : delete s[e], this._pend = s, a && this._send(e, a);
	}
	_act(e, t) {
		let n = e.slice(0, e.indexOf("."));
		if (!this.hass || En(this.hass, e) || ![
			"lock",
			"light",
			"switch"
		].includes(n)) return this._more(e);
		let r = n === "lock";
		if (r && t === "unlocked" && !this._cfg.unlock) return;
		let i = r ? t === "locked" ? "lock" : "unlock" : t === "on" ? "turn_on" : "turn_off";
		this._call(e, e, n, i, {}, t);
	}
	_fail(e) {
		let t = this._pend[e];
		t && !t.failed && (clearTimeout(t.timer), this._pend = {
			...this._pend,
			[e]: this._failed(e, t)
		});
	}
	_failed(e, t) {
		let n = window.setTimeout(() => {
			if (this._pend[e] !== void 0 && this._pend[e].failed) {
				let t = { ...this._pend };
				delete t[e], this._pend = t;
			}
		}, 1e4);
		return {
			entity: t.entity,
			want: t.want,
			failed: !0,
			timer: n
		};
	}
	_subscribe() {
		let e = this._cfg.entities.weather, t = this.hass?.connection;
		if (!t || this._subFor === e) return;
		if (this._unsubscribe(), !e) {
			this._forecast = [];
			return;
		}
		this._subFor = e;
		let n = Yo(this.hass?.states[e]?.attributes.supported_features);
		this._fcType = n, t.subscribeMessage((e) => {
			this._raw = e.forecast ?? [], this._forecast = Qo(this._raw, this._now, n);
		}, {
			type: "weather/subscribe_forecast",
			entity_id: e,
			forecast_type: n
		}).then((e) => this._unsub = e).catch(() => {
			this._forecast = [];
		}), this._hourly = [];
		let r = this.hass?.states[e]?.attributes.supported_features;
		n !== "hourly" && typeof r == "number" && r & 2 && t.subscribeMessage((e) => {
			this._hourly = Array.isArray(e.forecast) ? e.forecast : [], this._wday !== null && this.requestUpdate();
		}, {
			type: "weather/subscribe_forecast",
			entity_id: e,
			forecast_type: "hourly"
		}).then((e) => this._unsubH = e).catch(() => this._hourly = []);
	}
	_unsubscribe() {
		try {
			this._unsub?.();
		} catch {}
		try {
			this._unsubH?.();
		} catch {}
		this._unsub = void 0, this._unsubH = void 0, this._subFor = "";
	}
	_fetchLog(e, t, n, r, i, a = sd) {
		let o = this._log[e];
		o && Date.now() - o.at < a || this._inflight.has(e) || !this.hass?.callWS || !t || (this._inflight.add(e), this.hass.callWS({
			type: "history/history_during_period",
			start_time: new Date(n).toISOString(),
			end_time: new Date(r).toISOString(),
			entity_ids: [t],
			minimal_response: !i,
			no_attributes: !i,
			significant_changes_only: !1
		}).then((e) => e?.[t] ?? null).catch(() => null).then((t) => {
			this._inflight.delete(e), this._log = {
				...this._log,
				[e]: {
					at: Date.now(),
					rows: t
				}
			};
		}));
	}
	_fetch(e, t, n, r, i = "5minute", a = !1) {
		let o = this._hist[e];
		o && Date.now() - o.at < 3e5 || this._inflight.has(e) || !this.hass?.callWS || !t || (this._inflight.add(e), this.hass.callWS({
			type: "recorder/statistics_during_period",
			start_time: new Date(n).toISOString(),
			end_time: new Date(r).toISOString(),
			statistic_ids: [t],
			period: i,
			types: [i === "day" ? a ? "change" : "state" : "mean"],
			units: this._units()
		}).then((e) => i === "day" ? a ? Aa(e?.[t]) : ka(e?.[t]) : ja(e?.[t])).catch(() => null).then((t) => {
			this._inflight.delete(e), this._hist = {
				...this._hist,
				[e]: {
					at: Date.now(),
					pts: t && t.length ? t : null
				}
			};
		}));
	}
	_fetchBy(e, t, n, r, i = "5minute") {
		let a = t.filter(Boolean), o = this._hist[e];
		o && Date.now() - o.at < 3e5 || this._inflight.has(e) || !this.hass?.callWS || !a.length || (this._inflight.add(e), this.hass.callWS({
			type: "recorder/statistics_during_period",
			start_time: new Date(n).toISOString(),
			end_time: new Date(r).toISOString(),
			statistic_ids: a,
			period: i,
			types: ["mean"],
			units: this._units()
		}).then((e) => {
			let t = {};
			for (let n of a) t[n] = ja(e?.[n]);
			return Object.values(t).some((e) => e.length) ? t : null;
		}).catch(() => null).then((t) => {
			this._inflight.delete(e), this._hist = {
				...this._hist,
				[e]: {
					at: Date.now(),
					pts: null,
					by: t
				}
			};
		}));
	}
	_change(e, t, n, r) {
		let i = this._hist[e];
		i && Date.now() - i.at < 3e5 || this._inflight.has(e) || !this.hass?.callWS || !t || (this._inflight.add(e), this.hass.callWS({
			type: "recorder/statistic_during_period",
			statistic_id: t,
			fixed_period: {
				start_time: new Date(n).toISOString(),
				end_time: new Date(r).toISOString()
			},
			types: ["change"],
			units: this._units()
		}).then((e) => typeof e?.change == "number" && Number.isFinite(e.change) ? [{
			t: n,
			v: e.change
		}] : null).catch(() => null).then((t) => {
			this._inflight.delete(e), this._hist = {
				...this._hist,
				[e]: {
					at: Date.now(),
					pts: t
				}
			};
		}));
	}
	_fetchCast() {
		let e = "cast:energy", t = this._hist[e];
		if (t && Date.now() - t.at < 3e5 || this._inflight.has(e) || !this.hass?.callWS) return;
		this._inflight.add(e);
		let n = X(this._now, 1);
		this.hass.callWS({ type: "energy/solar_forecast" }).then((e) => Ca(e).filter((e) => e.t >= n)).catch(() => null).then((t) => {
			this._inflight.delete(e), this._hist = {
				...this._hist,
				[e]: {
					at: Date.now(),
					pts: t && t.length ? t : null
				}
			};
		});
	}
	_units() {
		let e = this.hass ? Mn(this.hass) : null;
		return {
			power: "W",
			energy: "kWh",
			...e ? { temperature: `\u00b0${e}` } : {}
		};
	}
	_more(e) {
		e && this.dispatchEvent(new CustomEvent("hass-more-info", {
			detail: { entityId: e },
			bubbles: !0,
			composed: !0
		}));
	}
	_close = () => {
		this._letGo(), this._menu = null, this._open = null, this._sel = null, this._row = null, this._eday = null, this._vol = null, this._mfavs = !1, this._ms = null;
	};
	_back = () => {
		this._sel = null, this._row = null, this._eday = null, this._focusHead = !0;
	};
	_pick(e) {
		this._sel = this._sel === e ? null : e, this._row = null, this._eday = null;
	}
	_floors(e, t, n = "", r = 3, i = k) {
		let a = {
			upstairs: "Upstairs",
			main: "Main floor",
			basement: "Basement"
		};
		return D`<div class="hmap ${n}">
      ${Qe(e, (e) => e.floor, (e) => D`<div
          class="floor f-${e.floor}"
          role="group"
          aria-label=${a[e.floor]}
          style="grid-template-rows:repeat(${e.rows},auto);flex-grow:${e.rows}${r === 3 ? "" : `;grid-template-columns:repeat(${r},minmax(0,1fr))`}"
        >
          ${t(e)}
        </div>`)}${i}
    </div>`;
	}
	_following = !1;
	_focusMenu = !1;
	_day(e, t, n) {
		let r = Ho(e.sky), i = this._skyStyle(e.sky, t), a = D`<div class="d">${e.day}</div>
      ${r ? qs(r, e.cond) : D`<div class="c">${e.cond}</div>`}
      <div class="hi">${e.hi}</div>
      <div class="lo">${e.lo}</div>`;
		if (n === void 0) return D`<div class="dy" style=${i}>${a}</div>`;
		let o = this._wday === n;
		return D`<button class="dy ${o ? "on" : ""}" style=${i} aria-pressed=${String(o)} aria-label=${`${e.day}: ${e.cond}, ${e.hi} ${e.lo}. ${o ? "Hide" : "Show"} its hours`} @click=${() => this._wday = o ? null : n}>
      ${a}
    </button>`;
	}
	_skyStyle(e, t) {
		let n = this._cfg.sky_colors[e], r = n ? Ps(n, e, t) : null;
		return r ? `--db:${r.bg};--di:${r.ink};--gbg:${r.bg}` : "";
	}
	_dayHours(e, t = this._wday) {
		let n = t === null ? void 0 : this._forecast[t];
		if (t === null || !n) return k;
		let r = this.hass?.states[this._cfg.entities.weather]?.attributes, i = (e) => typeof r?.[e] == "string" ? r[e] : void 0, a = Jo(this._fcType === "hourly" ? this._raw : this._hourly, this._raw, this._fcType, t, this._now, Vn(this.hass), {
			wind: i("wind_speed_unit"),
			rain: i("precipitation_unit")
		}), o = a?.facts.length ? a.facts.join(" · ") : a ? "" : "Nothing more for this day";
		return D`<div class="hours" style=${this._skyStyle(n.sky, e)}>
      ${o ? D`<div class="hf">${o}</div>` : k}
      ${a?.hours.length ? D`<div class="hg">
            ${a.hours.map((e) => D`<div class="hr">
                <span class="ht">${e.time}</span>${e.glyph ? qs(e.glyph, e.cond) : D`<span class="c">${e.cond}</span>`}<b>${e.temp}</b><span class="hp">${e.rain}</span>
              </div>`)}
          </div>` : k}
    </div>`;
	}
	_figure(e, t, n = k) {
		let r = this._sel === e.key, i = t ? r ? t.ink : Ns(t.panel, t.bg) : "";
		return D`<button class="fig ${r ? "sel" : ""}" data-k=${`f-${e.key}`} aria-pressed=${String(r)} @click=${() => this._pick(e.key)}>
      <b class=${e.known ? "big" : "big none"}
        >${e.big}${e.unit ? D` <small>${e.unit}</small>` : k}${e.glyph ? D`<span class="fsky" style="--gbg:${i}">${qs(e.glyph, e.sky ?? "")}</span>` : k}</b
      ><span class="note">${e.note}</span>${n}
    </button>`;
	}
	_panel(e, t) {
		if (!this._sel) return k;
		let n = e.panels[this._sel];
		return n ? D`<div class="det ${this._sel === "outside" ? "out" : ""}" role="region" data-title=${n.title} aria-label=${`${n.title} ${n.now}`}>
      ${n.chart ? this._chart(n.chart, n.chart.entity) : k}
      ${this._sel === "outside" && e.climate && !this._rail && this._forecast.length ? D`<div class="fc pd">${this._forecast.map((e) => this._day(e, this._theme().dark))}</div>` : k}
      ${this._lines(n.lines ?? [])}
      ${n.rows.map((e, n) => this._row_(e, n, t))}
      ${this._sel === "cost" && e.energy ? this._week(e.energy.week) : k}
    </div>` : k;
	}
	_lines(e) {
		return e.map((e) => D`<div class="row line"><span>${e[0]}</span><b>${e[1]}</b></div>`);
	}
	_row_(e, t, n) {
		let r = e.bar === null ? k : D`<span class="rbar" style="background:${n.track}"><i style="width:${Math.round(e.bar * 100)}%"></i></span>`, i = D`<span class="rn">${e.name}</span>${r}<b class="rv">${e.value}</b>`, a = e.bar === null ? "nb" : "", o = e.go;
		if (o) return D`<button class="row ${a}" @click=${() => this._pick(o)}>${i}<span class="chev">\u203a</span></button>`;
		if (e.detail) {
			let r = this._row === t, o = e.detail;
			return D`<button class="row ${a} ${r ? "on" : ""}" aria-expanded=${String(r)} @click=${() => this._row = r ? null : t}>
          ${i}<span class="chev">\u203a</span>
        </button>
        ${r ? D`<div class="rdet">
              ${o.chart ? this._chart(o.chart, o.entity) : k} ${o.strip ? this._strip(o.strip.entity, o.strip.verb) : k}
              ${this._lines(o.lines)} ${(o.rows ?? []).map((e, t) => this._row_(e, -1 - t, n))}
            </div>` : k}`;
		}
		let s = e.act;
		if (s?.kind === "light") {
			let t = this._pend[s.entity], n = this.hass?.states[s.entity]?.state === "on", r = t && !t.failed ? t.want === "on" ? "Turning on" : "Turning off" : t?.failed ? "No answer" : e.value, i = D`<span class="rn">${e.name}</span><b class="rv">${r}</b>`;
			return D`<button
        class="row act nb ${t && !t.failed ? "pend" : ""}"
        aria-label=${`${e.name} ${n ? "on. Turn off" : "off. Turn on"}`}
        aria-busy=${t && !t.failed ? "true" : "false"}
        @click=${() => this._act(s.entity, n ? "off" : "on")}
      >
        ${i}<span></span>
      </button>`;
		}
		return s ? D`<button class="row act ${a}" @click=${() => this._more(s.entity)}>${i}<span></span></button>` : D`<div class="row ${a}">${i}<span></span></div>`;
	}
	_chart(e, t) {
		let n = this._hist[`24h:${e.entity}`], r = this._now.getTime(), i = r - od, a, o = "", s = "";
		if (!n) a = D`<span class="cmsg"></span>`;
		else if (!n.pts) a = D`<span class="cmsg">No history</span>`;
		else {
			let t = n.pts.filter((e) => e.t >= i - 3e5 && e.t <= r + 3e5), c = t.map((e) => e.v), l = 0, u;
			e.unit === "%" ? u = 100 : e.unit === "deg" ? (l = Math.floor((Math.min(...c) - 1) / 5) * 5, u = Math.max(l + 5, Math.ceil((Math.max(...c) + 1) / 5) * 5), s = `${l}\u00b0`) : u = pd(Math.max(...c, 1)), o = e.unit === "%" ? "100%" : e.unit === "deg" ? `${u}\u00b0` : e.unit === "ppm" ? `${u} ppm` : u >= 1e3 ? `${u / 1e3} kW` : `${u} W`;
			let d = (e) => (e - i) / od * 300, f = (e) => 96 - (Math.max(l, Math.min(u, e)) - l) / (u - l) * 92, p = "", m = -Infinity;
			for (let e of t) p += `${e.t - m > 6e5 ? "M" : "L"}${d(e.t).toFixed(1)} ${f(e.v).toFixed(1)}`, m = e.t;
			a = D`<svg viewBox="0 0 300 96" preserveAspectRatio="none" aria-hidden="true">
        ${O`<path class="grid" d="M0 4H300"></path><path class="ln" d=${p}></path>`}
      </svg>`;
		}
		return D`<button class="chart" aria-label="Last 24 hours. Open the full history" @click=${() => this._more(t)}>
      <span class="ctop">${o}</span>${s ? D`<span class="clow">${s}</span>` : k}${a}
      <span class="caxis"><span>24 hours ago</span><span>Now</span></span>
    </button>`;
	}
	_strip(e, t) {
		let n = this._log[`24h:${e}`], r = this._now.getTime(), i = r - od, a, o = [];
		if (!n) a = D`<span class="smsg"></span>`;
		else if (!n.rows) a = D`<span class="smsg">No history</span>`;
		else {
			let e = ns(n.rows, i, r, es);
			a = D`<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">${e.map((e) => {
				let t = (e.from - i) / od * 300, n = Math.max(1.5, ((e.to ?? r) - e.from) / od * 300);
				return O`<rect x=${t.toFixed(1)} y="0" width=${n.toFixed(1)} height="24" rx="1"></rect>`;
			})}</svg>`;
			let s = e.filter((e) => e.from > Math.max(i, Z(this._now))), c = e.filter((e) => e.from > i).pop();
			o = [[`${t} today`, s.length === 0 ? "Not yet" : s.length === 1 ? "Once" : `${s.length} times`], ...c ? [[`Last ${t.toLowerCase()}`, ((e) => wn(e, Vn(this.hass)))(c.from)]] : []];
		}
		return D`<button class="strip" aria-label="Last 24 hours. Open the full history" @click=${() => this._more(e)}>
      <span class="sbar">${a}</span>
      <span class="caxis"><span>24 hours ago</span><span>Now</span></span>
    </button>
    ${o.map((e) => D`<div class="row line"><span>${e[0]}</span><b>${e[1]}</b></div>`)}`;
	}
}, hd = 350, gd = (e) => (1 - e * .17).toFixed(2), _d = [];
function vd(e) {
	let t = Math.round(e / 6e4);
	return t >= 60 ? `${Math.floor(t / 60)} h${t % 60 ? ` ${t % 60} min` : ""}` : `${t} min`;
}
var yd = class extends md {
	_wantStats() {
		if (!this.hass) return;
		let e = this._now.getTime(), t = Eo(this.hass, this._cfg, this._now, this._asked), n = this._model(t);
		if (this._open === "energy") {
			let t = this._cfg.entities, r = this._cfg.energy, i = Z(this._now);
			if (r.today.solar === "meter" ? this._change(`chg:${r.today.solar_meter}`, r.today.solar_meter, i, e) : this._fetch(`today:${t.solar_in}`, t.solar_in, i, e), r.today.cost === "cumulative" ? (this._fetch(`week:${t.cost_today}`, t.cost_today, X(this._now, 6), i, "day", !0), this._change(`chg:${t.cost_today}`, t.cost_today, i, e)) : this._fetch(`week:${t.cost_today}`, t.cost_today, X(this._now, 6), i, "day"), t.grid_today && r.today.grid === "cumulative") this._change(`chg:${t.grid_today}`, t.grid_today, i, e);
			else if (!t.grid_today) {
				let t = ca(this._cfg);
				this._fetchBy(t.key, t.ids, i, e);
			}
			r.forecast === "energy" && this._fetchCast();
			let a = n?.energy && this._sel ? n.energy.details[this._sel] : void 0, o = a ? this._dplot(a) : void 0;
			if (o && !(a.group && this._rail) && this._fetchPlot(o), a?.week === "cost") for (let e of [
				"off_peak",
				"mid_peak",
				"peak"
			]) for (let n of [t.cost[e].cost, t.cost[e].used]) n && this._fetch(`days:${n}`, n, X(this._now, 6), i, "day");
			if (a && this._rail && n?.energy) for (let [e, t] of Object.entries(n.energy.sparks)) e !== this._sel && this._fetchPlot(t);
			let s = this._sel === "peak" && n?.energy?.peak ? this._peakPlot(n.energy, n.energy.peak) : null;
			if (s && this._fetchBy(s.key, s.ids, s.from, Math.min(e, s.t1), s.from < e - 7776e5 ? "hour" : "5minute"), this._sel === "peak" && this._rail && n?.energy) for (let e of Object.values(n.energy.sparks)) this._fetchPlot(e);
			if (a?.group && this._rail) for (let e of a.lines) e.plot && this._fetchPlot(e.plot);
			let c = a && this._row !== null ? a.lines[this._row] : void 0;
			c?.plot && this._fetchPlot(c.plot), a?.week === "solar" && (r.today.solar === "meter" ? this._fetch(`days:${r.today.solar_meter}`, r.today.solar_meter, X(this._now, 5), i, "day", !0) : this._fetchBy(`days:${t.solar_in}`, [t.solar_in], X(this._now, 5), Z(this._now), "day"));
		}
		let r = t.find((e) => e.key === "climate");
		if (this._open === "climate" && r) {
			this._fetchLog(`day:${r.entity}`, r.entity, Z(this._now), e, !0), r.entity.startsWith("climate.") && this._fetchLog(this._wkKey(r.entity), r.entity, X(this._now, 6), Z(this._now), !0, Infinity);
			let t = n?.climate?.floors.flatMap((e) => e.rooms.map((e) => e.entity)).filter(Boolean) ?? [];
			(this._sel?.startsWith("room:") || this._rail) && t.length && this._fetchBy("rooms:24h", t, e - od, e);
			let i = this._cfg.entities.air, a = [
				i.co2,
				i.humidity,
				i.aqi
			].filter(Boolean);
			this._sel?.startsWith("room:") && a.length && this._fetchBy("air:24h", a, e - od, e);
			let o = n?.panels.outside?.chart;
			this._rail && o && this._fetch(`24h:${o.entity}`, o.entity, e - od, e);
		}
		let i = this._sel ? n?.panels[this._sel] : void 0;
		i?.chart && !(this._open === "climate" && this._sel?.startsWith("room:")) && this._fetch(`24h:${i.chart.entity}`, i.chart.entity, e - od, e), this._open === "house" && this._sel && this._fetchLog(`wk7:${this._sel}`, this._sel, X(this._now, 6), e, !1);
		let a = this._detail(n);
		a?.chart && this._fetch(`24h:${a.chart.entity}`, a.chart.entity, e - od, e), a?.strip && this._fetchLog(`24h:${a.strip.entity}`, a.strip.entity, e - od, e, !1);
	}
	_wkKey(e) {
		return `wk:${e}:${Z(this._now)}`;
	}
	_fetchPlot(e) {
		let t = e.faint ? [.../* @__PURE__ */ new Set([...e.ids, e.faint.id])] : e.ids;
		this._fetchBy(e.key, t, e.from, this._now.getTime());
	}
	_solarToday() {
		let e = this._cfg.energy;
		if (e.today.solar === "meter") return this._hist[`chg:${e.today.solar_meter}`]?.pts?.[0]?.v ?? null;
		let t = this._hist[`today:${this._cfg.entities.solar_in}`];
		return t?.pts ? Ma(t.pts, Z(this._now)) : null;
	}
	_cast() {
		let e = this._hist["cast:energy"];
		return this._cfg.energy.forecast === "energy" && e?.pts ? wa(e.pts, this._now) : null;
	}
	_energyMore() {
		let e = this._cfg.entities, t = this._cfg.energy, n = {}, r = (e) => this._hist[`chg:${e}`]?.pts?.[0]?.v ?? null;
		if (e.cost_today && t.today.cost === "cumulative" && (n.cost = r(e.cost_today)), e.grid_today && t.today.grid === "cumulative") n.grid = r(e.grid_today);
		else if (!e.grid_today) {
			let e = ca(this._cfg), t = this._hist[e.key]?.by;
			n.grid = t ? la(t, e, Z(this._now)) : null;
		}
		return t.forecast === "energy" && (n.forecast = this._cast()), n;
	}
	_eskin = null;
	_energy(e, t) {
		this._eskin = t;
		let n = e.energy, r = n.peak, i = !!this._sel && (!!n.details[this._sel] || this._sel === "peak" && !!r), a = e.figures.find((e) => e.key === "cost"), o = e.figures.filter((e) => e.key !== "cost"), s = [
			"etop",
			a ? "" : "nc",
			o.length === 1 ? "one" : "",
			r ? "pk" : ""
		].filter(Boolean).join(" ");
		return D`<div class="eview ${i ? `cpt s-${this._sel}` : ""}">
      ${e.figures.length || r ? D`<div class=${s}>${a ? this._costFig(a, n.week) : k}${r ? this._peakFig(r) : k}${o.map((e) => this._figure(e))}</div>` : k}
      ${this._flow(n)} ${i ? this._sel === "peak" ? this._pdet(n, r) : this._edet(n, this._sel) : k}
    </div>`;
	}
	_peakFig(e) {
		let t = this._sel === "peak";
		return D`<button class="fig pk ${e.attn ? "attn" : ""} ${t ? "sel" : ""}" data-k="f-peak" style=${e.attn ? `--redink:${this._theme().dark ? "#ffb3a8" : "#b3261e"}` : ""} aria-pressed=${String(t)} aria-label=${e.words} @click=${() => this._pick("peak")}>
      <span class="cw">
        <b class="big">${e.big}</b><span class="note">${e.note}</span>
      </span>
      ${e.marks.length ? D`<span class="wk pkm" aria-hidden="true">${e.marks.map((e) => D`<i class=${`g-${e ?? "none"}`}></i>`)}</span>` : k}
    </button>`;
	}
	_pdet(e, t) {
		let n = Z(this._now), r = this._eday !== null && this._eday !== n ? t.rows.find((e) => e.at === this._eday) : void 0, i = this._theme().dark ? "#ffb3a8" : "#b3261e", a = r ? [
			{
				key: "end",
				name: `${r.day}, ended peak at`,
				...r.pred === null ? {} : { q: `predicted ${Math.round(r.pred)}%` },
				value: r.ended
			},
			{
				key: "c",
				name: "Bought at peak prices",
				q: r.bought,
				value: r.cost
			},
			...r.reasons.map((e, t) => ({
				key: `r${t}`,
				name: e,
				value: ""
			}))
		] : [], o = this._peakPlot(e, t), s = this._peakMark(t, r ?? (t.graded ? t.rows[t.rows.length - 1] : void 0), i);
		return D`<div class="det edet pdet" role="region" data-title="Peak" aria-label=${`Peak ${t.big} ${t.note}`} style="--redink:${i}">
      <div class="pwords">${r ? D`<div class="elines">${a.map((e, t) => this._eline(e, t))}</div>` : t.summary ? D`<p class="psum">${t.summary}</p>` : k}</div>
      ${o ? this._pmGraph(o.key, [{
			plot: o,
			name: "Battery",
			sw: 0
		}], s) : k} ${this._pbars(t, r)}
    </div>`;
	}
	_peakPlot(e, t) {
		let n = e.details.battery.plot, r = this._cfg.entities.gauge;
		if (!n || !r) return null;
		let i = Z(this._now), a = this._eday ?? i, o = a === i || t.rows.some((e) => e.at === a) ? a : i, s = da(this._cfg, new Date(o + 432e5)), { strip: c, price: l, calc: u, ...d } = n;
		return {
			...d,
			ids: [r],
			key: `peak:${o}`,
			from: o,
			t0: o + (this._rail ? 0 : 6e4),
			t1: o + od,
			ticks: [],
			...s.length ? { strip: s } : {}
		};
	}
	_peakMark(e, t, n) {
		let r = t ? t.pred : e.fc;
		if (r === null || e.endHour === null) return [];
		let i = (t?.at ?? Z(this._now)) + e.endHour * 36e5, a = this._eskin?.ink ?? "#ffffff", o = 15e5;
		return [{
			id: "peak|mark",
			name: t ? "predicted" : "expected",
			color: t ? n : nd(a, .8),
			unit: "%",
			axis: 0,
			anchorZero: !0,
			width: 3,
			...t ? {} : { dash: !0 },
			points: [{
				t: i - o,
				v: r
			}, {
				t: i + o,
				v: r
			}]
		}];
	}
	_pbars(e, t) {
		let n = Z(this._now), r = [...e.rows.map((e) => ({
			k: e.day,
			v: e.end,
			pred: e.pred,
			at: e.at,
			fc: !1,
			bad: e.g === "fair" || e.g === "poor",
			g: e.grade
		})), ...e.graded ? [] : [{
			k: "Today",
			v: e.fc,
			pred: null,
			at: n,
			fc: !0,
			bad: !1,
			g: ""
		}]];
		if (!r.length) return k;
		let i = (e) => Math.max(0, Math.min(100, e)), a = t?.at ?? n;
		return D`<div class="week pkw" role="group" aria-label="Peak by day" style="grid-template-columns:repeat(${r.length},minmax(0,1fr))">
      ${r.map((e) => {
			let t = e.at === a, r = Math.max(e.v ?? 0, e.pred ?? 0), o = `${e.k} ${e.v === null ? e.fc ? "no forecast" : "not said" : `${Math.round(e.v)}%${e.fc ? " expected" : ""}`}${e.pred === null ? "" : `, predicted ${Math.round(e.pred)}%`}${e.g ? `, ${e.g}` : ""}`;
			return D`<button
          class="wd ${t ? "on" : ""} ${e.fc ? "fc" : ""} ${e.bad ? "bad" : ""}"
          aria-pressed=${String(t)}
          aria-label=${o}
          ?disabled=${e.at === null}
          @click=${() => this._eday = t || e.at === n ? null : e.at}
        >
          <span class="wb"
            >${e.v === null ? k : D`<i style="height:${i(e.v)}%"></i>`}${e.pred === null ? k : D`<b class="pt" style="bottom:${i(e.pred)}%"></b>`}<span class="wv" style="bottom:calc(${i(r)}% + 3px)"
              >${e.fc ? "" : e.v === null ? "-" : `${Math.round(e.v)}%`}</span
            ></span
          >
          <span class="wl"><span>${e.k.split(" ")[0]}</span> <span>${e.k.split(" ")[1] ?? ""}</span></span>
        </button>`;
		})}
    </div>`;
	}
	_costFig(e, t) {
		let n = Math.max(.01, ...t.map((e) => e.cost ?? 0)), r = t.length ? `. Last 7 days: ${t.map((e) => `${e.label} ${e.value}`).join(", ")}` : "";
		return D`<button class="fig cost ${this._sel === e.key ? "sel" : ""}" data-k=${`f-${e.key}`} aria-pressed=${String(this._sel === e.key)} aria-label=${`${e.big} ${e.note}${r}`} @click=${() => this._pick(e.key)}>
      <span class="cw">
        <b class=${e.known ? "big" : "big none"}>${e.big}</b><span class="note">${e.note}</span>
      </span>
      ${t.length ? D`<span class="wk" aria-hidden="true">
            ${t.map((e) => D`<i class="${e.today ? "today" : ""}" style="height:${e.cost === null ? 0 : Math.max(4, Math.round((e.cost ?? 0) / n * 100))}%"></i>`)}
          </span>` : k}
    </button>`;
	}
	_week(e) {
		return this._bars(e, "", "Days before today", this._dayOf("cost"));
	}
	_bars(e, t, n, r) {
		if (!e.length) return k;
		let i = Math.max(.01, ...e.map((e) => (e.cost ?? 0) + (e.more ?? 0))), a = (e) => Math.round(e / i * 100), o = (e) => {
			if (!e.more) return D`<i style="height:${e.cost === null ? 0 : Math.max(3, a(e.cost ?? 0))}%"></i>`;
			let t = (e.cost ?? 0) + e.more;
			return D`<i class="more" style="height:${a(t)}%;--done:${Math.round((e.cost ?? 0) / t * 100)}%"></i>`;
		};
		return D`<div
      class="week ${t ? "u" : ""}"
      role="group"
      aria-label=${n}
      style="grid-template-columns:repeat(${e.length},minmax(0,1fr))${t ? " auto" : ""}"
    >
      ${e.map((e) => {
			let n = e.day !== void 0 && e.day === r, i = D`<span class="wv">${e.today ? D`&nbsp;` : e.cost === null ? "-" : e.value}</span>
          <span class="wb">${o(e)}</span>
          <span class="wl">${e.today ? "Today" : e.label}</span>`;
			return e.ahead || e.day === void 0 ? D`<span class="wd ahead" aria-label=${`${e.label} ${e.value}${t ? ` ${t}` : ""} forecast`}>${i}</span>` : D`<button
          class="wd ${n ? "on" : ""}"
          aria-pressed=${String(n)}
          aria-label=${`${e.today ? "Today" : e.label} ${e.value}${t ? ` ${t}` : ""}`}
          @click=${() => this._eday = n && this._eday !== null ? null : e.day}
        >
          ${i}
        </button>`;
		})}
      ${t ? D`<span class="wu">${t}</span>` : k}
    </div>`;
	}
	_dayOf(e) {
		return this._eday === null ? e === "solar" && (this._solarToday() ?? 0) < .01 ? X(this._now, 1) : Z(this._now) : this._eday;
	}
	_dplot(e) {
		let t = e.plot;
		if (!t || e.week !== "solar") return t;
		let n = Z(this._now), r = this._dayOf("solar");
		if (r === n) return t;
		let i = `day:${r}:${t.key}`, a = t.faint && !t.faint.pts ? t.faint.id : "", o = a ? (this._hist[i]?.by?.[a] ?? []).filter((e) => e.t >= r && e.t < r + 864e5) : [], s = o.length ? Ma(o, r) : null;
		return {
			...t,
			key: i,
			from: r,
			t0: r + (t.t0 - n),
			t1: r + (t.t1 - n),
			...a ? { faint: {
				id: a,
				label: s === null ? "forecast" : `forecast ${V(s)} kWh`
			} } : { faint: void 0 }
		};
	}
	_dayRows(e) {
		if (e.week !== "cost") return e;
		let t = this._dayOf("cost");
		if (t === Z(this._now)) return e;
		let n = this._cfg.entities, r = (e) => e ? this._hist[`days:${e}`]?.pts?.find((e) => e.t >= t && e.t < t + 864e5)?.v ?? null : null, i = [
			"off_peak",
			"mid_peak",
			"peak"
		].map((e) => ({
			c: r(n.cost[e].cost),
			used: r(n.cost[e].used)
		})), a = fa(this._cfg, new Date(t + 432e5), i, null, null, Fn(this.hass), Vn(this.hass));
		return {
			split: a.split,
			lines: a.lines
		};
	}
	_flow(e) {
		let t = e.flows, n = (e, t) => O`<path class=${t ? "on" : "off"} d=${e}></path>`, r = (t) => e.pills.some((e) => e.key === t), i = r("solar"), a = r("battery"), o = this._cfg.energy.topology === "grid_tied", s = {
			solar: [0, 0],
			grid: i || a ? [0, 70] : [0, 35],
			battery: [36, 0],
			house: [72, 35]
		}, c = e.pills.map((e) => `${e.label} ${e.value}`).join(", "), l = !o && i && a ? O`${n("M28 15H36", t.solarBattery)} ${n("M28 80C44 80 50 62 50 30", t.gridBattery)}
          ${n("M28 92C56 92 58 58 72 58", t.gridHouse)} ${n("M64 15C70 15 68 42 72 42", t.batteryHouse)}` : O`${i && a ? n("M28 15H36", t.solarBattery) : k}
          ${i ? n(a ? "M28 24C34 24 34 48 50 48H72" : "M28 15C52 15 56 46 72 46", !!t.solarHouse) : k}
          ${!o && a ? n("M28 80C44 80 50 62 50 30", t.gridBattery) : k}
          ${n(i || a ? "M28 92C56 92 58 58 72 58" : "M28 50H72", t.gridHouse)} ${a ? n("M64 15C70 15 68 42 72 42", t.batteryHouse) : k}`, u = [
			"solar",
			"battery",
			"house",
			"grid"
		].filter(r), d = [];
		i && a && d.push([
			"solar",
			"battery",
			t.solarBattery
		]), i && (!a || o) && d.push([
			"solar",
			"house",
			!!t.solarHouse
		]), a && d.push([
			"battery",
			"house",
			t.batteryHouse
		]), d.push([
			"house",
			"grid",
			t.gridHouse
		]), !o && a && d.push([
			"battery",
			"grid",
			t.gridBattery
		]);
		let f = d.map(([e, t, n]) => [
			u.indexOf(e),
			u.indexOf(t),
			n
		]).filter(([e, t]) => e >= 0 && t >= 0).map(([e, t, n]) => D`<i class="cl ${Math.abs(e - t) === 1 ? "v" : "g"} ${n ? "on" : "off"}" style="--a:${Math.min(e, t)};--b:${Math.max(e, t)}" aria-hidden="true"></i>`);
		return D`<div class="flow" role="group" aria-label=${c} style="--n:${u.length}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${l}</svg>
      ${f}
      ${e.pills.map((t) => {
			let [n, r] = s[t.key], i = this._sel && this._sel !== t.key && this._rail ? e.sparks[t.key] : void 0;
			return D`<button class="pill ${this._sel === t.key ? "sel" : ""} ${t.note ? "hn" : ""}" data-k=${`p-${t.key}`} aria-pressed=${String(this._sel === t.key)} style="left:${n}%;top:${r}%;--i:${u.indexOf(t.key)}" aria-label=${`${t.label} ${t.value}${t.note ? `, ${t.note}` : ""}`} @click=${() => this._pick(t.key)}>
          <span>${t.label}</span>${i ? this._spark(i) : k}${t.note ? D`<span class="bv">${dd(t.value)}<em class="bn">${t.note}</em></span>` : dd(t.value)}
        </button>`;
		})}
    </div>`;
	}
	_spark(e) {
		let t = this._pts(e);
		if (!t || t.pts.length < 2) return k;
		let n = e.unit === "%", r = Math.max(...t.pts.map((e) => e.v)), i = n ? 100 : r;
		if (!(i > 0)) return k;
		let a = (t) => (t - e.t0) / (e.t1 - e.t0) * 100, o = (e) => (1 - Math.max(0, Math.min(i, e)) / i) * 100, s = "", c = -Infinity;
		for (let e of t.pts) s += `${e.t - c > 6e5 ? "M" : "L"}${a(e.t).toFixed(2)} ${o(e.v).toFixed(1)}`, c = e.t;
		return D`<i class="spk" aria-hidden="true"
      ><svg viewBox="0 0 100 100" preserveAspectRatio="none">${O`<path d=${s}></path>`}</svg><b>${n ? "100%" : `peak ${Qi(r)}`}</b></i
    >`;
	}
	_eRects = null;
	_eBefore() {
		let e = this.renderRoot.querySelector(".eview");
		if (this._eRects = null, !e || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.querySelectorAll("[data-k]")) t.set(n.dataset.k, n.getBoundingClientRect());
		let n = e.querySelector(".edet");
		n && t.set("", n.getBoundingClientRect()), this._eRects = t;
	}
	_eAfter() {
		let e = this._eRects;
		this._eRects = null;
		let t = this.renderRoot.querySelector(".eview");
		if (!e || !t) return;
		let n = (e, t, n) => {
			let r = e.getBoundingClientRect();
			if (!r.width || !r.height) return;
			let i = t.left - r.left, a = t.top - r.top, o = t.width / r.width, s = t.height / r.height;
			!n && Math.abs(i) < 1 && Math.abs(a) < 1 && Math.abs(o - 1) < .01 && Math.abs(s - 1) < .01 || e.animate([{
				transformOrigin: "0 0",
				transform: `translate(${i}px, ${a}px) scale(${o}, ${s})`,
				...n ? { opacity: 0 } : {}
			}, {
				transformOrigin: "0 0",
				transform: "none",
				...n ? { opacity: 1 } : {}
			}], {
				duration: 320,
				easing: "cubic-bezier(.2,.7,.2,1)"
			});
		};
		for (let r of t.querySelectorAll("[data-k]")) {
			let t = e.get(r.dataset.k);
			t && n(r, t, !1);
		}
		let r = t.querySelector(".edet"), i = this._sel ? e.get(`p-${this._sel}`) ?? e.get(`f-${this._sel}`) : void 0;
		r && i && !e.has("") && n(r, i, !0);
		for (let e of t.querySelectorAll(".flow svg, .flow .cl")) e.animate([
			{ opacity: 0 },
			{
				opacity: 0,
				offset: .6
			},
			{ opacity: 1 }
		], {
			duration: 420,
			easing: "ease-out"
		});
	}
	_edet(e, t) {
		let n = e.details[t], r = e.panels[t], i = this._cfg.entities;
		this._cfg.energy;
		let a = this._rail && n.group ? n.lines.flatMap((e, t) => e.plot ? [{
			plot: e.plot,
			name: e.name,
			sw: e.sw ?? 0,
			i: t
		}] : []) : [], o = `group:${t}`, s = this._pmRanges(o), c = this._dplot(n), l = this._dayRows(n);
		return D`<div class="det edet" role="region" data-title=${r.title} aria-label=${`${r.title} ${r.now}`}>
      ${a.length ? this._pmGraph(o, a) : k}
      ${c && !a.length ? this._pmGraph(c.key, [{
			plot: c,
			name: r.title,
			sw: 0
		}]) : k} ${n.gridTo && n.plot ? this._gridTo(n.plot) : k}
      ${n.gridOut && n.plot ? this._gridOut(n.plot) : k}
      ${l.split ? this._split(l) : k}
      ${l.lines.length ? D`<div class="elines">
            ${s && a.length ? D`<div class="erow emhd"><span class="rn"></span><span class="rm">In it</span><span class="rm">Average</span><b class="rv">Now</b><span class="chev"></span></div>` : k}
            ${l.lines.map((e, t) => this._eline(e, t, s && e.plot ? this._pmSum(e.plot, s, !0) : null, a.length > 1))}
          </div>` : k}
      ${n.week === "cost" ? i.cost_today ? this._week(e.week) : k : n.week === "solar" ? this._solarDays() : k}
    </div>`;
	}
	_solarDays() {
		let e = this._cfg.entities, t = this._cfg.energy, n = t.today.solar === "meter", r = n ? this._hist[`days:${t.today.solar_meter}`]?.pts ?? [] : this._hist[`days:${e.solar_in}`]?.by?.[e.solar_in] ?? [], i = t.forecast === "energy" ? this._cast()?.tomorrow ?? null : jn(this.hass, e.solar_tomorrow), a = t.forecast === "energy" || !!e.solar_tomorrow, o = t.forecast === "energy" ? this._cast()?.left ?? null : jn(this.hass, e.solar_left);
		return this._bars(Sa(r, this._now, this._solarToday(), i, 5, n, a, o), "kWh", "Solar by day", this._dayOf("solar"));
	}
	_gridOut(e) {
		let t = this._hist[e.key]?.by, n = t ? sa(t, this._cfg, Z(this._now)) : null;
		return n === null ? k : D`<div class="elines">${this._eline({
			key: "out",
			name: "To the grid",
			value: `${V(n)} kWh`
		}, 0)}</div>`;
	}
	_split(e) {
		let t = e.split.reduce((e, t) => e + Math.max(0, t), 0);
		return D`<div class="split" aria-hidden=${e.splitOpens ? "false" : "true"}>
      ${e.split.map((n, r) => {
			if (n <= 0 || t <= 0) return k;
			let i = `flex:${n};opacity:${gd(r)}`;
			if (!e.splitOpens) return D`<i style=${i}></i>`;
			let a = e.lines.find((e) => e.sw === r), o = e.lines.indexOf(a);
			return D`<button class="sl" style=${i} aria-label=${a ? `${a.name} ${a.value}` : ""} tabindex="-1" @click=${() => this._row = this._row === o ? null : o}></button>`;
		})}
    </div>`;
	}
	_eline(e, t, n = null, r = !1) {
		let i = D`${e.sw === void 0 ? k : D`<span class="sw" style="opacity:${gd(e.sw)}"></span>`}<span class="rn">${e.name}</span
      >${e.bar === void 0 ? k : D`<span class="pb"><i style="width:${Math.round(Math.max(0, Math.min(1, e.bar)) * 100)}%"></i></span>`}${e.q === void 0 ? k : D`<span class="rq">${e.q}</span>`}${n ? n.map((e) => D`<span class="rm">${e}</span>`) : k}<b class="rv">${e.value}</b>`;
		if (!e.plot) return D`<div class="erow ${e.yet ? "yet" : ""}">${i}<span class="chev"></span></div>`;
		let a = this._row === t, o = r && this._lit === t, s = r ? {
			enter: (e) => e.pointerType === "mouse" && this._light(t),
			down: (e) => e.pointerType !== "mouse" && this._light(t),
			off: (e) => (e.type === "pointerleave" || e.pointerType !== "mouse") && this._light(null)
		} : null;
		return D`<button
        class="erow tap ${a ? "on" : ""} ${o ? "lit" : ""}"
        aria-expanded=${String(a)}
        @click=${() => this._row = a ? null : t}
        @pointerenter=${s ? s.enter : null}
        @pointerdown=${s ? s.down : null}
        @pointerup=${s ? s.off : null}
        @pointercancel=${s ? s.off : null}
        @pointerleave=${s ? s.off : null}
      >
        ${i}<span class="chev">\u203a</span>
      </button>
      ${a ? D`<div class="emore">${this._pmGraph(e.plot.key, [{
			plot: e.plot,
			name: e.name,
			sw: 0
		}])}${e.note ? D`<span class="enote">${e.note}</span>` : k}</div>` : k}`;
	}
	_lit = null;
	_light(e) {
		this._lit !== e && (this._lit = e, this.requestUpdate());
	}
	_pmView = /* @__PURE__ */ new Map();
	_pmRanges(e) {
		let t = this._rng;
		return t && t.key === e && t.sig === this._msig() ? t.ranges : null;
	}
	_pmGraph(e, t, n = []) {
		let r = t[0].plot, i = this._eskin?.ink ?? "#ffffff", a = [], o = !0;
		for (let n of t) {
			this._hist[n.plot.key] || (o = !1);
			let s = this._pts(n.plot);
			if (!s) continue;
			let c = (t, n, a) => ({
				id: `${e}|${t}`,
				name: t,
				color: nd(i, n),
				unit: r.unit,
				axis: 0,
				anchorZero: !0,
				points: a.map((e) => ({
					t: e.t,
					v: e.v
				}))
			}), l = t.length > 1 && this._lit !== null ? n.i === this._lit ? 1 : .18 : null;
			a.push(c(n.name, l ?? Number(gd(n.sw)), s.pts)), n.plot.faint && s.faint.length && a.push(c(n.plot.faint.label, .5, s.faint));
		}
		let s = a.some((e) => e.points.length);
		s && a.push(...n);
		let c = this._pmRanges(e), l = {
			startMs: r.t0,
			endMs: r.t1
		}, u = this._pmView.get(e) ?? l, d = zn(Fn(this.hass)), f = this._now.getTime();
		return D`<div class="ech pm" tabindex="-1">
      <div class="pmw">
        ${s ? D`<hearth-chart
              .series=${a}
              .dashboardView=${u}
              .bounds=${l}
              .selections=${c ?? _d}
              .mode=${"measure"}
              .holdMs=${hd}
              .compact=${!this._rail}
              .now=${f}
              .strokeWidth=${2}
              .locale=${this.hass?.locale?.language}
              .addArmed=${!!c && !!this._rng?.add}
              @ranges-changed=${(t) => this._pmSet(e, t.detail.ranges, t.currentTarget)}
              @chart-tap=${() => this._pmTap(e, r.entity)}
              @view-changed=${(t) => this._pmZoom(e, t.detail.view)}
              @zoom-selected=${(t) => this._pmZoom(e, t.detail.range)}
              @zoom-back=${() => this._pmZoom(e, null)}
              @contextmenu=${(e) => {
			e.preventDefault(), e.stopPropagation();
		}}
            ></hearth-chart>` : o ? D`<span class="pmsg">No history</span>` : k}
      </div>
      ${r.strip ? D`<span class="pstrip"
            ><span class="pu">${d.unit}</span>${r.strip.map((e) => {
			let t = (e.from - r.t0) / (r.t1 - r.t0) * 100, n = (e.to - e.from) / (r.t1 - r.t0) * 100;
			return D`<i class="lv${e.level}" style="left:calc(${t.toFixed(2)}% + 1px);width:calc(${n.toFixed(2)}% - 2px)">${d.text(e.rate)}</i>`;
		})}<span class="pnow" style="left:${((f - r.t0) / (r.t1 - r.t0) * 100).toFixed(2)}%"></span
          ></span>` : k}
      ${r.faint && a.length > t.length ? D`<span class="pmkey"><i></i>${r.faint.label}</span>` : k}
      ${c ? this._pmHead(c, t.length === 1 ? this._pmSum(r, c, !1) : null) : k}
    </div>`;
	}
	_pmHead(e, t) {
		let n = Vn(this.hass), r = e.map((e) => `${wn(e.startMs, n)} to ${wn(e.endMs, n)}`).join(", "), i = !!this._rng?.add;
		return D`<div class="emh">
      <span class="ew">${r}<i>${vd(rd(e))}</i></span>${t ? D`<b class="er">${t.join(", ")}</b>` : k}
      <button class="${i ? "on" : ""}" aria-pressed=${String(i)} aria-label="Add a stretch" @click=${() => this._rng &&= {
			...this._rng,
			add: !i
		}}>+</button>
      <button @click=${() => this._rng = null}>Clear</button>
    </div>`;
	}
	_pmSum(e, t, n) {
		let r = this._pts(e);
		if (!r) return null;
		if (e.unit === "%") {
			let e = r.pts.filter((e) => t.some((t) => e.t >= t.startMs && e.t <= t.endMs));
			return e.length ? [`${Math.round(e[0].v)}% to ${Math.round(e[e.length - 1].v)}%`] : null;
		}
		let i = e.price ? (e) => ha(this._cfg, e) : void 0, a = 0, o = 0, s = 0;
		for (let e of t) {
			let t = Ta(r.pts, Math.floor(e.startMs / Oa) * Oa, Math.ceil(e.endMs / Oa) * Oa, i);
			a += t.kwh, o += t.covered, s += t.cost ?? 0;
		}
		let c = o ? `${Math.round(a * 1e3 * 36e5 / o).toLocaleString()} W` : "", l = `${a < 1 ? a.toFixed(2) : V(a)} kWh`;
		return n ? [l, c] : [
			l,
			...c ? [`${c} avg`] : [],
			...i ? [$i(s, Fn(this.hass))] : []
		];
	}
	_pmSet(e, t, n) {
		this._suppress = Date.now() + 400, n?.closest(".ech")?.focus({ preventScroll: !0 }), this._rng = t.length ? {
			key: e,
			sig: this._msig(),
			ranges: t,
			add: !1
		} : null;
	}
	_pmTap(e, t) {
		this._suppress = Date.now() + 400, this._pmRanges(e) ? this._rng = null : this._more(t);
	}
	_pmZoom(e, t) {
		t ? this._pmView.set(e, t) : this._pmView.delete(e), this.requestUpdate();
	}
	_pmFit() {
		let e = this.renderRoot.querySelectorAll(".pmw");
		for (let e of this._pmSeen) e.isConnected || (this._pmRO?.unobserve(e), this._pmSeen.delete(e));
		for (let t of e) {
			!this._pmSeen.has(t) && typeof ResizeObserver < "u" && (this._pmRO ??= new ResizeObserver(() => this._pmFit()), this._pmRO.observe(t), this._pmSeen.add(t));
			let e = t.querySelector("hearth-chart"), n = Math.floor(t.clientHeight);
			e && n > 0 && e.fixedHeight !== n && (e.fixedHeight = n);
		}
	}
	_pmRO = null;
	_pmSeen = /* @__PURE__ */ new Set();
	_pts(e) {
		let t = this._hist[e.key]?.by;
		if (!t) return null;
		let n = (t) => t >= e.t0 - 3e5 && t <= e.t1 + 3e5;
		return {
			pts: ba(t, e.ids, e.calc).filter((e) => n(e.t)),
			faint: e.faint ? (e.faint.pts ?? t[e.faint.id] ?? []).filter((e) => n(e.t)) : []
		};
	}
	_msig() {
		return `${this._open}|${this._sel}|${this._row}`;
	}
	_mclick(e) {
		return this._rng ? !e.target.closest?.(".emh, hearth-chart") && (this._rng = null, e.stopPropagation(), e.preventDefault(), !0) : !1;
	}
	_gridTo(e) {
		let t = this._cfg.entities, n = this._hist[e.key]?.by, r = n ? xa(n, t.mains, t.grid_in, t.inverter_out, Z(this._now)) : null;
		if (!r) return k;
		let i = [{
			key: "b",
			name: "Battery",
			value: `${V(r.battery)} kWh`,
			sw: 0
		}, {
			key: "h",
			name: "House",
			value: `${V(r.house)} kWh`,
			sw: 1
		}];
		return D`${this._split({
			split: [r.battery, r.house],
			lines: i
		})}
      <div class="elines">${i.map((e, t) => this._eline(e, t))}</div>`;
	}
};
// src/card/places-view.ts
function bd(e) {
	return e ? "--hground:#141420;--room:#1b2436;--room-up:#272138;--room-main:#1b2436;--room-down:#2b221c;--lampink:#ffd48a;--redink:#ffb3a8" : "--hground:#eceef4;--room:#d3deef;--room-up:#e0dbee;--room-main:#d3deef;--room-down:#eadfd3;--lampink:#9a5a00;--redink:#b3261e";
}
var xd = [], Sd = 700, Cd = class extends yd {
	_lockChip(e, t, n, r = 1) {
		let i = this._pend[e], a = this.hass?.states[e]?.state === "jammed", o;
		o = i && !i.failed ? i.want === "locked" ? "Locking" : "Unlocking" : i?.failed ? a ? "Jammed" : "No answer" : n === "locked" ? "Locked" : n === "unlocked" ? a ? "Jammed" : "Unlocked" : "No data";
		let s = n === "locked" ? "unlocked" : "locked", c = n === "locked" ? this._cfg.unlock ? `${t} locked. Unlock` : `${t} locked` : n === "unlocked" ? `${t} unlocked. Lock` : `${t} lock: no data. Lock`, l = r > 1 ? r - 1 : 0;
		return D`<button
      class="ctl chip ${n === "unlocked" ? "inv" : ""} ${i && !i.failed ? "pend" : ""}"
      aria-label=${l ? `${c}. ${r} locks` : c}
      aria-busy=${i && !i.failed ? "true" : "false"}
      @click=${() => this._act(e, s)}
    >
      ${o}${l ? D`<span class="more">+${l}</span>` : k}
    </button>`;
	}
	_climate(e, t) {
		let n = e.climate, r = this._sel, i = r ? e.panels[r] : void 0, a = !!i && !this._rail, o = [
			0,
			1,
			2
		], s = /* @__PURE__ */ new Map();
		a && n.floors.forEach((e, t) => e.rooms.forEach((e) => s.set(e, t * 100 + e.row * 10 + e.col)));
		let c = !!i && !!r && (r === "outside" || r.startsWith("room:")), l = this._rail && !i, u = l ? this._hist["rooms:24h"]?.by : void 0, d = (t) => {
			if (!l) return k;
			if (t.key === "outside") return this._cspark(this._hist[`24h:${e.panels.outside?.chart?.entity ?? ""}`]?.pts ?? void 0, "fsp");
			let r = n.ctl?.entity, i = r && this._log[this._wkKey(r)] ? this._thermoRows(r) : null;
			if (t.key !== "ran" || !i) return k;
			let a = xs(i, this._now), o = Math.max(.01, ...a.map((e) => e.cost ?? 0));
			return D`<span class="cwk" aria-hidden="true">${a.map((e) => D`<i class=${e.today ? "today" : ""} style="height:${Math.max(3, Math.round((e.cost ?? 0) / o * 100))}%"></i>`)}</span>`;
		}, f = n.floors.find((t) => t.rooms.some((t) => e.panels[t.key]?.lines?.length)), p = f?.rooms.find((t) => e.panels[t.key]?.lines?.length), m = (e) => e >= 0 && e < o.length && !f.rooms.some((t) => t !== p && t.row === p.row && o.indexOf(t.col) === e), h = p ? o.indexOf(p.col) : -1, g = p ? m(h + 1) ? h : m(h - 1) ? h - 1 : null : null, _ = a ? p : g === null ? void 0 : p;
		return this._airWide = !!_, this._airCpt = !!i && !a, D`${this._zones(n)}<div class="figs row2">${e.figures.map((e) => this._figure(e, t, d(e)))}</div>
      ${n.odd ? D`<div class="odd">${n.odd}</div>` : k}
      ${this._floors(n.floors, (e) => e.rooms.map((e) => {
			let t = u ? this._cspark(u[e.entity], "rsp") : k, n = s.get(e);
			return e === _ ? this._airRoom(e, g ?? 0, t, n) : this._room(e, o.indexOf(e.col), t, n);
		}), a ? "cmap cset" : i ? "cmap cpt" : "cmap", o.length)}
      ${i ? c ? this._cdet(e, n, r, t) : r === "ran" ? this._rdet(e, n, t) : this._panel(e, t) : k}`;
	}
	_rdet(e, t, n) {
		let r = e.panels.ran, i = t.ctl?.entity, a = i ? this._thermoRows(i) : null, o = i && a && this._log[this._wkKey(i)] ? xs(a, this._now) : null, s = this._now.getTime(), c = Z(this._now), l = o?.[o.length - 1]?.cost ?? 0, u = this._eday ?? (l > 0 || !o ? c : X(this._now, 1)), d = u === c ? s : X(new Date(u + 1296e5), 0), f = r.title.startsWith("Cooling") ? "cooling" : "heat";
		return D`<div class="det cdet ran" role="region" data-title=${r.title} aria-label=${`${r.title} ${r.now}`}>
      ${r.rows.map((e, t) => this._row_(e, t, n))}
      ${o ? this._bars(o, "hours", `Hours the ${f} ran, by day`, u) : k}
      ${a && o ? this._runStrip(Ss(a, u, Math.min(s, d)), u, u === c) : k}
    </div>`;
	}
	_runStrip(e, t, n) {
		let r = (e) => Math.max(0, Math.min(100, (e - t) / od * 100)), i = -99, a = e.sets.map((e) => {
			let t = r(e.t), n = t - i > 7;
			return n && (i = t), D`<em class="${n ? "up" : "dn"} ${t < 3 ? "l" : ""}" style="left:${t.toFixed(2)}%">${H(e.v)}</em>`;
		}), o = n ? "Today" : new Date(t).toLocaleDateString("en-US", { weekday: "long" }), s = Vn(this.hass);
		return D`<div class="rstrip" aria-label=${`${o}: ${e.runs.length} runs`}>
        <span class="rsn">${o}</span
        ><span class="rsb"
          >${e.runs.map((e) => D`<i style="left:${r(e.from).toFixed(2)}%;width:${Math.max(.5, r(e.to ?? this._now.getTime()) - r(e.from)).toFixed(2)}%"></i>`)}${a}</span
        >
      </div>
      <span class="ecap rcap"
        ><span style="left:25%">${s ? "06:00" : "6 AM"}</span><span style="left:50%">${s ? "12:00" : "Noon"}</span><span style="left:75%">${s ? "18:00" : "6 PM"}</span></span
      >`;
	}
	_thermoRows(e) {
		let t = this._log[this._wkKey(e)]?.rows, n = this._log[`day:${e}`]?.rows;
		return !t && !n ? null : [...t ?? [], ...n ?? []];
	}
	_cdet(e, t, n, r) {
		let i = e.panels[n], a = this._now.getTime(), o = a - od, s = [], c = i.chart?.entity ?? "", l = null, u = t.figures.find((e) => e.key === "ran")?.note.startsWith("cooling") ? "cooling" : "heat";
		if (n === "outside") {
			let e = this._hist[`24h:${c}`]?.pts;
			e && s.push({
				name: "Outside",
				pts: e,
				a: 1,
				w: 2
			});
		} else {
			let e = this._hist["rooms:24h"]?.by, r = t.floors.flatMap((e) => e.rooms), i = r.find((e) => e.key === n);
			if (c = i?.entity ?? c, e) {
				for (let t of r) t !== i && e[t.entity]?.length && s.push({
					name: t.name,
					pts: e[t.entity],
					a: .32,
					w: 1.2
				});
				i && e[i.entity]?.length && s.push({
					name: i.name,
					pts: e[i.entity],
					a: 1,
					w: 2.2
				});
			}
			let u = t.ctl?.entity, d = u ? this._thermoRows(u) : null;
			if (d && e) {
				let e = bs(d, o, a);
				e.some(Boolean) && s.push({
					name: "Set to",
					pts: e,
					a: .75,
					w: 1.5,
					dash: !0,
					step: !0
				}), l = ns(d, o, a, ts);
			}
		}
		let d = n === "outside" ? !!this._hist[`24h:${c}`] : !!this._hist["rooms:24h"];
		return D`<div class="det cdet ${n === "outside" ? "out" : ""}" style="--hot:${this._theme().dark ? "#ffb3a8" : "#b3261e"}" role="region" data-title=${i.title} aria-label=${`${i.title} ${i.now}`}>
      ${this._tchart(n, s, l, u, o, a, c, r, d)}
      ${n === "outside" && !this._rail && this._forecast.length ? D`<div class="fc pd">${this._forecast.map((e) => this._day(e, this._theme().dark))}</div>` : k}
      ${n === "outside" ? this._lines(i.lines ?? []) : this._airWide ? k : this._airLines(i.lines ?? [])}
    </div>`;
	}
	_airLines(e) {
		let t = this._cfg.entities.air, n = this._ct, r = this._hist["air:24h"]?.by, i = (e, t) => {
			let i = e ? n === null ? Number(this.hass?.states[e]?.state) : ws(r?.[e], n) : null;
			return [t, i === null || !Number.isFinite(i) ? null : i];
		}, a = {
			CO2: [
				t.co2,
				1e3,
				" ppm"
			],
			Humidity: [
				t.humidity,
				Infinity,
				"%"
			],
			"Air quality index": [
				t.aqi,
				100,
				""
			]
		};
		return e.map(([e, t]) => {
			let n = a[e], [, r] = n ? i(n[0], t) : [t, null], o = n && r !== null ? `${Math.round(r).toLocaleString("en-US")}${n[2]}` : t;
			return D`<div class="row line"><span>${e}</span><b class=${n && r !== null && r >= n[1] ? "hi" : ""}>${o}</b></div>`;
		});
	}
	_airRoom(e, t, n, r) {
		let i = !this._rail || this._airCpt && this._airShort, a = this._cfg.entities.air, o = this._sel === e.key, s = o ? this._ct : null, c = this._hist["air:24h"]?.by, l = (e) => {
			if (!e) return null;
			if (s === null) {
				let t = Number(this.hass?.states[e]?.state);
				return Number.isFinite(t) ? t : null;
			}
			return ws(c?.[e], s);
		}, u = l(a.humidity), d = l(a.co2), f = l(a.aqi), p = s === null ? e.temp : ws(this._hist["rooms:24h"]?.by?.[e.entity], s), m = e.value.replace(/^[\d.-]+/, ""), h = (e, t, n, r, a) => t === null ? k : D`<span class="rv2" aria-label=${e}>${i && r ? k : D`<em>${e}</em>`}<span class=${t >= a ? "hi" : ""}><span class="v" style="min-width:${i ? 0 : n}ch">${Math.round(t).toLocaleString("en-US")}</span>${r}</span></span>`, g = o || e.odd, _ = this._theme().dark === g ? "#b3261e" : "#ff9b8f";
		return D`<button
      class="place room ${r === void 0 ? "wide" : "air"} ${i ? "sh" : ""} ${e.odd ? "inv" : ""} ${o ? "sel" : ""}"
      aria-pressed=${String(o)}
      aria-label=${`${e.name}, ${e.value}. Last 24 hours`}
      style="${r === void 0 ? `grid-row:${e.row + 1};grid-column:${t + 1} / span 2` : `order:${r}`};--hot:${_}"
      @click=${() => this._pick(e.key)}
    >
      <span class="pname">${e.name}</span>
      <span class="rd"
        >${o && !i ? D`<span class="when">${s === null ? "" : wn(s, Vn(this.hass))}</span>` : k}${h("Humidity", u, 3, "%", Infinity)}${h("CO2", d, 5, " ppm", 1e3)}${h("AQI", f, 3, "", 100)}</span
      >
      <b class="temp">${p === null ? e.value : D`<span class="dg">${Math.round(p)}</span>${m}`}</b>${n}
    </button>`;
	}
	_tchart(e, t, n, r, i, a, o, s, c) {
		let l = this.hass ? `\u00b0${Mn(this.hass) ?? "F"}` : "°", u = t.map((e) => {
			let t = [], n = i;
			for (let r of e.pts) r ? (t.push({
				t: r.t,
				v: r.v
			}), n = r.t) : t.push({
				t: n,
				v: null
			});
			return {
				id: `c|${e.name}`,
				name: e.name,
				color: nd(s.ink, e.a),
				unit: l,
				axis: 0,
				anchorZero: !1,
				points: t,
				...e.dash ? { dash: !0 } : {},
				width: e.w
			};
		}), d = `c:${e}`, f = this._pmRanges(d), p = {
			startMs: i,
			endMs: a
		}, m = this._pmView.get(d) ?? p, h = (e) => (Math.max(i, Math.min(a, e)) - i) / (a - i) * 100;
		return D`<div class="ech pm" tabindex="-1">
      <div class="pmw">
        ${u.length ? D`<hearth-chart
              .series=${u}
              .dashboardView=${m}
              .bounds=${p}
              .selections=${f ?? xd}
              .mode=${"measure"}
              .holdMs=${350}
              .compact=${!this._rail}
              .now=${a}
              .strokeWidth=${2}
              .locale=${this.hass?.locale?.language}
              .addArmed=${!!f && !!this._rng?.add}
              @ranges-changed=${(e) => this._pmSet(d, e.detail.ranges, e.currentTarget)}
              @chart-tap=${() => this._pmTap(d, o)}
              @hover-time=${(e) => {
			this._ct !== e.detail.timeMs && (this._ct = e.detail.timeMs, this.requestUpdate());
		}}
              @view-changed=${(e) => this._pmZoom(d, e.detail.view)}
              @zoom-selected=${(e) => this._pmZoom(d, e.detail.range)}
              @zoom-back=${() => this._pmZoom(d, null)}
              @contextmenu=${(e) => {
			e.preventDefault(), e.stopPropagation();
		}}
            ></hearth-chart>` : c ? D`<span class="pmsg">No history</span>` : k}
      </div>
      ${n ? D`<span class="hstrip"><span class="pu">${r}</span>${n.map((e) => D`<i style="left:${h(e.from).toFixed(2)}%;width:${Math.max(.2, h(e.to ?? a) - h(e.from)).toFixed(2)}%"></i>`)}</span>` : k}
      ${f ? this._pmHead(f, this._tstats(t, f)) : k}
    </div>`;
	}
	_tstats(e, t) {
		let n = e.find((e) => e.a === 1 && !e.dash), r = n ? Cs(n.pts, t) : null, i = (e) => `${e.toFixed(1)}\u00b0`;
		return r ? [
			`average ${i(r.avg)}`,
			`low ${i(r.lo)}`,
			`high ${i(r.hi)}`
		] : null;
	}
	_airWide = !1;
	_airCpt = !1;
	_airShort = !1;
	_airNeed = null;
	_fitAir() {
		let e = this.renderRoot.querySelector(".cmap.cpt .place.wide");
		if (!e) return;
		let t = e.querySelector(".pname"), n = e.querySelector(".rd"), r = e.querySelector(".temp");
		if (!t || !n || !r) return;
		let i = `${t.textContent}|${[...n.querySelectorAll(".rv2")].map((e) => e.getAttribute("aria-label")).join()}`;
		if (!e.classList.contains("sh")) {
			let a = n.querySelector(".when") ? null : document.createElement("span");
			a && (a.className = "when", n.prepend(a));
			let o = parseFloat(getComputedStyle(e).columnGap) || 0;
			this._airNeed = {
				key: i,
				w: t.scrollWidth + n.getBoundingClientRect().width + r.getBoundingClientRect().width + 2 * o
			}, a?.remove();
		} else if (this._airNeed?.key !== i) {
			this._airNeed = null, this._airShort = !1, this.requestUpdate();
			return;
		}
		let a = this._airNeed.w > e.clientWidth + .5;
		a !== this._airShort && (this._airShort = a, this.requestUpdate());
	}
	_ct = null;
	_dtip = null;
	_zones(e) {
		return e.zones ? D`<div class="zones">
      ${e.zones.map((e) => D`<div class="zone" role="group" aria-label=${e.name}>
          <span class="zn">${e.name}</span>
          ${e.setpoint === null ? D`<button class="zv ${e.word === "No data" ? "none" : ""}" aria-label=${`${e.name}, ${e.word}. Its controls`} @click=${() => this._more(e.entity)}>${e.word}</button>` : this._stepper(e.entity, e.setpoint, `${e.name} `)}
        </div>`)}
    </div>` : k;
	}
	_stepper(e, t, n = "") {
		let r = this._pend[`temp:${e}`], i = !!r && !r.failed, a = i ? Number(r.want) : t;
		return D`<div class="ctl stepper ${i ? "pend" : ""}">
      <button aria-label=${`${n}Cooler`.replace(/^(.+ )C/, "$1c")} @click=${() => this._tempTap(e, -1, t)}>&minus;</button
      ><button class="sv" aria-label=${`${n}${r?.failed ? "No answer" : `Set to ${a} degrees`}. Thermostat`} aria-busy=${String(i)} @click=${() => this._more(e)}
        >${r?.failed ? D`<small>No answer</small>` : D`${a}&deg;`}</button
      ><button aria-label=${`${n}Warmer`.replace(/^(.+ )W/, "$1w")} @click=${() => this._tempTap(e, 1, t)}>+</button>
    </div>`;
	}
	_tdeb = {};
	_tempTap(e, t, n) {
		let r = this.hass, i = r?.states[e];
		if (!r?.callService || !i || z(i, "temperature") === null) return this._more(e);
		let a = `temp:${e}`, o = this._pend[a], s = o && !o.failed ? Number(o.want) : n, c = Nn(r) ? .5 : 1, l = z(i, "min_temp") ?? -Infinity, u = z(i, "max_temp") ?? Infinity, d = t > 0 ? Math.floor(s / c + 1e-9) * c + c : Math.ceil(s / c - 1e-9) * c - c, f = Math.min(u, Math.max(l, d)), p = {
			domain: "climate",
			service: "set_temperature",
			data: {
				entity_id: e,
				temperature: f
			},
			done: (t) => Math.abs((z(t[e], "temperature") ?? NaN) - f) < c / 2
		};
		clearTimeout(o?.timer), clearTimeout(this._tdeb[e]), this._pend = {
			...this._pend,
			[a]: {
				entity: e,
				want: String(f),
				failed: !1,
				done: p.done,
				steps: []
			}
		}, this._tdeb[e] = window.setTimeout(() => {
			let e = this._pend[a];
			if (e && !e.failed && e.want === String(f)) {
				if (p.done(this.hass?.states ?? {})) {
					let e = { ...this._pend };
					delete e[a], this._pend = e;
				} else this._pend = {
					...this._pend,
					[a]: {
						...e,
						timer: this._timer(a, p)
					}
				}, this._send(a, p);
			}
		}, Sd);
	}
	_cspark(e, t) {
		if (!e || e.length < 2) return k;
		let n = this._now.getTime() - od, r = e.map((e) => e.v), i = Math.min(...r), a = Math.max(...r), o = Math.max(1, a - i), s = (i + a) / 2 - o / 2, c = "", l = -Infinity;
		for (let t of e) t.t < n - 3e5 || (c += `${t.t - l > 6e5 ? "M" : "L"}${((t.t - n) / od * 100).toFixed(2)} ${((1 - (t.v - s) / o) * 100).toFixed(1)}`, l = t.t);
		let u = Math.round(i) === Math.round(a) ? `${H(i)} all day` : `${Math.round(i)} to ${H(a)}`;
		return D`<i class="cspk ${t}" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${O`<path d=${c}></path>`}</svg></i
      ><span class="crng ${t}">${u}</span>`;
	}
	_room(e, t = e.col, n = k, r) {
		return D`<button
      class="place room ${e.odd ? "inv" : ""} ${e.temp === null ? "none" : ""} ${this._sel === e.key ? "sel" : ""}"
      aria-pressed=${String(this._sel === e.key)}
      aria-label=${`${e.name}, ${e.value}. Last 24 hours`}
      style=${r === void 0 ? `grid-row:${e.row + 1};grid-column:${t + 1}` : `order:${r}`}
      @click=${() => this._pick(e.key)}
    >
      <span class="pname">${e.name}</span><b class="temp">${e.value}</b>${n}
    </button>`;
	}
	_houseMap(e, t = !1) {
		this._hcost = t;
		let n = this._sel ? Pi(e).find((e) => e.entity === this._sel) : void 0, r = n ? e.floors.filter((e) => e.spots.some((e) => e.cells.some((e) => e.entity === n.entity))) : e.floors;
		return D`${this._floors(r, (e) => e.spots.map((e) => this._spot(e)), n ? "cpt" : "", 3, this._dimmer())}${n ? D`<div class="det hdet" role="region" data-title=${n.name} aria-label=${`${n.name}, the last 7 days`}>
        <div class="dname"><b>${n.name}</b>${n.known || n.silent !== void 0 ? n.silent === void 0 ? D`<span>${this._howLong(n.entity)}</span>` : k : D`<span>No data</span>`}</div>
        ${n.silent === void 0 ? this._doorWeek(n.entity) : D`<div class="row line"><span>Last report</span><b>${Td(n.silent, this._now, Vn(this.hass))}</b></div>
              <div class="row line"><span>Not counted until it reports again</span><b></b></div>`}
        </div>` : k}`;
	}
	_howLong(e) {
		let t = this._log[`wk7:${e}`]?.rows;
		if (!t) return "";
		let n = ss(t, X(this._now, 6), this._now.getTime()), r = (e) => Td(e, this._now, Vn(this.hass));
		return n.open ? n.since === null ? "open more than a week" : `open since ${r(n.since)}` : n.last === null ? "not opened this week" : `last opened ${r(n.last)}`;
	}
	_doorWeek(e) {
		let t = this._log[`wk7:${e}`], n = Vn(this.hass), r = t?.rows ? os(t.rows, this._now) : null;
		return D`<button class="dweek" aria-label="The last 7 days. Open the full history" @click=${() => this._more(e)}>
      ${r ? r.map((t, r) => D`<span class="dws"
              ><span class="dwn">${t.today ? "Today" : new Date(t.day).toLocaleDateString("en-US", { weekday: "short" })}</span
              ><span
                class="dwb"
                @pointermove=${(n) => n.pointerType === "mouse" && this._dtipAt(e, r, t.on, n, !1)}
                @pointerleave=${(e) => e.pointerType === "mouse" && this._dtip && (this._dtip = null, this.requestUpdate())}
                @click=${(n) => this._dtipAt(e, r, t.on, n, !0)}
                >${t.on.map(([t, n], i) => D`<i class=${this._dtip?.e === e && this._dtip.d === r && this._dtip.i === i ? "hot" : ""} style="left:${(t * 100).toFixed(2)}%;width:${((n - t) * 100).toFixed(2)}%"></i>`)}${this._dtipFor(e, t, r, n)}</span
              ></span
            >`) : D`<span class="smsg">${t ? "No history" : ""}</span>`}
      <span class="ecap dwcap"
        ><span style="left:25%">${n ? "06:00" : "6 AM"}</span><span style="left:50%">${n ? "12:00" : "Noon"}</span><span style="left:75%">${n ? "18:00" : "6 PM"}</span></span
      >
    </button>`;
	}
	_dtipAt(e, t, n, r, i) {
		let a = r.currentTarget.getBoundingClientRect(), o = a.width ? (r.clientX - a.left) / a.width : 0, s = a.width ? 16 / a.width : 0, c = -1, l = Infinity;
		n.forEach(([e, t], n) => {
			let r = o < e ? e - o : o > t ? o - t : 0;
			r <= s && r < l && ([c, l] = [n, r]);
		});
		let u = this._dtip?.e === e && this._dtip.d === t && this._dtip.i === c;
		if (i) {
			if (c < 0) return;
			r.stopPropagation(), this._dtip = u && r.pointerType !== "mouse" ? null : {
				e,
				d: t,
				i: c
			};
		} else if (u) return;
		else this._dtip = c < 0 ? null : {
			e,
			d: t,
			i: c
		};
		this.requestUpdate();
	}
	_dtipFor(e, t, n, r) {
		let i = this._dtip;
		if (!i || i.e !== e || i.d !== n) return k;
		let a = t.on[i.i];
		if (!a) return k;
		let o = X(new Date(t.day + 1296e5), 0) - t.day, [s, c] = [t.day + a[0] * o, t.day + a[1] * o], l = t.today && this._now.getTime() - c < 6e4, u = Math.max(1, Math.round((c - s) / 6e4)), d = u >= 60 ? `${Math.floor(u / 60)} h${u % 60 ? ` ${u % 60} min` : ""}` : `${u} min`, f = (a[0] + a[1]) / 2 * 100, p = t.today ? "Today" : new Date(t.day).toLocaleDateString("en-US", { weekday: "long" });
		return D`<b class="dtip" style="left:${f.toFixed(2)}%;transform:translate(-${Math.min(92, Math.max(8, f)).toFixed(0)}%, -100%)"
      >${wn(s, r)} to ${l ? "now" : wn(c, r)}<small>${p}, open ${d}${l ? " so far" : ""}</small></b
    >`;
	}
	_dim = null;
	_dimHold = null;
	_dimSent = 0;
	_dimLast = -1;
	_dimmable(e) {
		let t = this.hass?.states[e]?.attributes ?? {}, n = t.supported_color_modes;
		return typeof t.brightness == "number" || Array.isArray(n) && n.some((e) => e !== "onoff");
	}
	_bright(e) {
		let t = this.hass?.states[e];
		if (t?.state !== "on") return 0;
		let n = t.attributes?.brightness;
		return typeof n == "number" ? Math.round(n / 255 * 100) : 100;
	}
	_dimDown(e, t) {
		if (e.button !== 0) return;
		let n = e.currentTarget, r = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			e: t,
			t: window.setTimeout(() => {
				this._dimHold === r && (this._dimHold = null, this._dimOpen(t, r.x, r.y, r.id), this._suppress = Date.now() + 6e4);
			}, this._cfg.hold * 1e3)
		};
		clearTimeout(this._dimHold?.t), this._dimHold = r;
		try {
			n.setPointerCapture(e.pointerId);
		} catch {}
	}
	_dimMove = (e) => {
		let t = this._dimHold;
		t && t.id === e.pointerId && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8 && (clearTimeout(t.t), this._dimHold = null);
		let n = this._dim;
		if (!n || n.id !== e.pointerId) return;
		let r = n.abs ? this._dimAt(e.clientY) : n.v0 + (n.y0 - e.clientY) / 2;
		this._dimTo(r, !1);
	};
	_dimUp = (e) => {
		this._dimHold?.id === e.pointerId && (clearTimeout(this._dimHold.t), this._dimHold = null);
		let t = this._dim;
		t && t.id === e.pointerId && (t.id = null, this._dimTo(t.v, !0));
	};
	_dimOpen(e, t, n, r) {
		let i = this.renderRoot.querySelector(".hmap");
		if (!i) return;
		let a = i.getBoundingClientRect(), o = this._bright(e), s = Math.max(44, Math.min(a.width - 44, t - a.left)), c = Math.max(118, Math.min(a.height - 118, n - a.top));
		this._dim = {
			e,
			x: s,
			y: c,
			v: o,
			id: r,
			y0: n,
			v0: o,
			abs: !1
		}, this._dimLast = o, window.addEventListener("pointerdown", this._dimAway, !0), this.requestUpdate();
	}
	_dimAway = (e) => {
		e.composedPath().some((e) => e instanceof Element && e.classList.contains("dimmer")) || (e.stopPropagation(), this._dimClose(), this._suppress = Date.now() + 6e4);
	};
	_dimClose() {
		window.removeEventListener("pointerdown", this._dimAway, !0), this._dim && (this._dim = null, this.requestUpdate());
	}
	_dimAt(e) {
		let t = this.renderRoot.querySelector(".dimmer");
		if (!t) return this._dim?.v ?? 0;
		let n = t.getBoundingClientRect();
		return (n.bottom - e) / n.height * 100;
	}
	_dimTo(e, t) {
		let n = this._dim;
		if (!n) return;
		let r = Math.round(Math.max(0, Math.min(100, e)));
		r !== n.v && (n.v = r, this.requestUpdate());
		let i = Date.now();
		!t && i - this._dimSent < 250 || r === this._dimLast || (this._dimSent = i, this._dimLast = r, r === 0 ? this.hass?.callService?.("light", "turn_off", { entity_id: n.e }) : this.hass?.callService?.("light", "turn_on", {
			entity_id: n.e,
			brightness_pct: r
		}));
	}
	_dimmer() {
		let e = this._dim;
		if (!e) return k;
		let t = this.hass?.states[e.e]?.attributes?.friendly_name;
		return D`<div
      class="dimmer"
      role="slider"
      tabindex="0"
      aria-label=${`${typeof t == "string" ? t : "Light"}, brightness`}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow=${e.v}
      style="left:${e.x}px;top:${e.y}px"
      @pointerdown=${(t) => {
			t.stopPropagation(), e.id = t.pointerId, e.abs = !0;
			try {
				t.currentTarget.setPointerCapture(t.pointerId);
			} catch {}
			this._dimTo(this._dimAt(t.clientY), !1);
		}}
      @pointermove=${this._dimMove}
      @pointerup=${this._dimUp}
      @pointercancel=${this._dimUp}
      @click=${(e) => e.stopPropagation()}
      @keydown=${(t) => {
			if (t.key === "Escape") return this._dimClose();
			let n = t.key === "ArrowUp" ? 10 : t.key === "ArrowDown" ? -10 : 0;
			n && (t.preventDefault(), this._dimTo(e.v + n, !0));
		}}
    >
      <i style="height:${e.v}%"></i><b class=${e.v > 86 ? "on" : ""}>${e.v}%</b>
    </div>`;
	}
	_hcost = !1;
	_spot(e) {
		let t = e.cells.find((e) => this._pend[e.entity]?.failed), n = e.cells.some((e) => e.kind === "lock" && e.state === "jammed") ? "Jammed" : t ? "No answer" : e.name, r = e.cells.length, i = e.cells.flatMap((e, t) => {
			let n = this._dim?.e === e.entity ? this._dim.v : null;
			if (e.kind !== "light" || (n === null ? !e.active : n === 0)) return [];
			let i = this.hass?.states[e.entity]?.attributes?.brightness, a = .08 + .92 * (n === null ? typeof i == "number" ? Math.max(0, Math.min(1, i / 255)) : 1 : n / 100);
			return [`radial-gradient(150% 170% at calc(100% - ${r - 1 - t + .5} * var(--t)) calc(100% - var(--t) / 2), rgba(255,196,110,${(.62 * a).toFixed(3)}), rgba(255,170,80,${(.2 * a).toFixed(3)}) 45%, transparent 75%)`];
		}), a = e.cells.some((e) => (e.kind === "door" || e.kind === "window") && e.active && e.silent === void 0);
		return D`<div
      class="place ${a ? "open" : ""} ${a && this._hcost ? "red" : ""}"
      role="group"
      aria-label=${e.name}
      style="grid-row:${e.row + 1};grid-column:${e.col + 1};--lamp:${i.length ? i.join(",") : "none"}"
    >
      <span class="pname">${n}</span>
      ${e.cells.length ? D`<div class="things">${e.cells.map((e) => this._cell(e))}</div>` : k}
    </div>`;
	}
	_cell(e) {
		let t = this._pend[e.entity], n = !!t && !t.failed, r = `spot k-${e.kind} ${e.active ? "act" : ""} ${e.active && !e.quiet ? "inv" : ""} ${n ? "pend" : ""} ${e.known || e.silent !== void 0 ? "" : "none"} ${e.silent === void 0 ? "" : "out"} ${this._sel === e.entity ? "sel" : ""}`, i, a;
		if (e.kind === "light") {
			if (i = `${e.name}, ${n ? t.want === "on" ? "turning on" : "turning off" : e.state}. ${e.active ? "Turn off" : "Turn on"}${this._dimmable(e.entity) ? ". Hold to dim" : ""}`, a = () => this._act(e.entity, e.active ? "off" : "on"), this._dimmable(e.entity)) return D`<button
          class=${r}
          aria-label=${i}
          aria-busy=${String(n)}
          @click=${a}
          @pointerdown=${(t) => this._dimDown(t, e.entity)}
          @pointermove=${this._dimMove}
          @pointerup=${this._dimUp}
          @pointercancel=${this._dimUp}
          @contextmenu=${(t) => {
				t.preventDefault(), this._dimOpen(e.entity, t.clientX, t.clientY, null);
			}}
        >
          ${$(e.kind, e.active)}
        </button>`;
		} else if (e.kind === "lock") {
			let r = e.state === "locked";
			i = `${e.name}, ${n ? t.want === "locked" ? "locking" : "unlocking" : e.state}${r ? this._cfg.unlock ? ". Unlock" : "" : ". Lock"}`, a = () => this._act(e.entity, r ? "unlocked" : "locked");
		} else e.dialog ? (i = `${e.name}, ${e.silent === void 0 ? e.state : "no report"}. Its controls`, a = () => this._more(e.entity)) : (i = e.silent === void 0 ? `${e.name}, ${e.state}. Its week` : `${e.name}, no report since ${Td(e.silent, this._now, Vn(this.hass))}. Not counted`, a = () => {
			this._sel = this._sel === e.entity ? null : e.entity, this._row = null;
		});
		return D`<button class=${r} aria-label=${i} aria-busy=${String(n)} @click=${a}>${$(e.kind, e.active)}</button>`;
	}
}, wd = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
function Td(e, t, n = !1) {
	if (!e) return "Unknown";
	let r = new Date(e), i = r.getHours() % 12 || 12, a = n ? wn(e, !0) : `${i}:${String(r.getMinutes()).padStart(2, "0")} ${r.getHours() < 12 ? "AM" : "PM"}`;
	return r.toDateString() === t.toDateString() ? a : `${wd[r.getMonth()]} ${r.getDate()}, ${a}`;
}
// src/card/music-queue.ts
var Ed = 4e3, Dd = 48, Od = 10, kd = (e) => e.id || e.uri, Ad = class extends Cd {
	_qd = {};
	_qGone = [];
	_qFail = {};
	_qp = null;
	_qNoClick = 0;
	_qPlaced = !1;
	_qMover(e) {
		return !!qc(this.hass, this._maQ(e) ? "ma_move" : "move");
	}
	_maQ(e) {
		let t = this.hass;
		if (!t || !qc(t, "ma_queue")) return null;
		let n = ll(t, e), r = n ? t.states[n]?.attributes.active_queue : null;
		return n && typeof r == "string" && r ? {
			player: n,
			qid: r
		} : null;
	}
	_qOf(e) {
		let t = this.hass;
		if (!t || e.kind !== "music") return null;
		if (this._maQ(e.lead)) {
			let n = this._qd[e.lead];
			if (!n?.items || n.items.length < 2 || !n.ma) return null;
			let r = Yc(t.states[e.lead], n.items, n.ma.index);
			return r < 0 ? null : {
				items: n.items,
				now: r
			};
		}
		if (!Zc(t, this._cfg, e.lead)) return null;
		let n = this._qd[e.lead]?.items;
		if (!n || n.length < 2) return null;
		let r = $c(t.states[e.lead], n);
		return r < 0 ? null : {
			items: n,
			now: r
		};
	}
	_wantQueues() {
		let e = this.hass;
		if (!e?.callWS || this._open !== "music") return;
		let t = Date.now();
		for (let n of this._mlast) {
			if (n.kind !== "music") continue;
			if (this._maQ(n.lead)) {
				let r = this._qd[n.lead], i = String(e.states[n.lead]?.attributes.media_title ?? "");
				if (r?.busy) continue;
				(!r?.ma || (r.failed ? t - r.at > 3e4 : Yc(e.states[n.lead], r.items ?? [], r.ma.index) < 0 && r.miss !== i)) && (!r || t - r.at > 1500) && this._qFetch(n.lead);
				continue;
			}
			if (!Zc(e, this._cfg, n.lead)) continue;
			let r = e.states[n.lead], i = Number(r.attributes.queue_size), a = String(r.attributes.media_content_id ?? ""), o = this._qd[n.lead];
			o?.busy || (!o || o.size !== i || (o.failed ? t - o.at > 3e4 : o.items && $c(r, o.items) < 0 && o.miss !== a)) && (!o || t - o.at > 1500) && this._qFetch(n.lead);
		}
	}
	_qFetch(e) {
		let t = this.hass;
		if (!t?.callWS) return Promise.resolve(null);
		let n = this._qd[e];
		this._qd = {
			...this._qd,
			[e]: {
				size: n?.size ?? -1,
				at: Date.now(),
				items: n?.items ?? null,
				busy: !0
			}
		};
		let r = () => t.states[e], i = this._maQ(e);
		return i ? t.callWS({
			type: "call_service",
			domain: qc(t, "ma_queue") ?? "hearth_queue",
			service: "ma_queue",
			service_data: { queue_id: i.qid },
			return_response: !0
		}).then((e) => Jc(e?.response)).catch(() => null).then((t) => {
			let n = String((this.hass?.states[e] ?? r())?.attributes.media_title ?? ""), a = this._qd[e];
			return this._qd = {
				...this._qd,
				[e]: t ? {
					size: t.items.length,
					at: Date.now(),
					items: t.items,
					busy: !1,
					ma: {
						qid: i.qid,
						index: t.index
					},
					...Yc(this.hass?.states[e], t.items, t.index) < 0 ? { miss: n } : {}
				} : {
					size: -1,
					at: Date.now(),
					items: a?.items ?? null,
					busy: !1,
					failed: !0,
					...a?.ma ? { ma: a.ma } : {}
				}
			}, this.requestUpdate(), t?.items ?? null;
		}) : t.callWS({
			type: "call_service",
			domain: "sonos",
			service: "get_queue",
			target: { entity_id: e },
			return_response: !0
		}).then((t) => Qc(t?.response, e)).catch(() => null).then((t) => {
			let n = this.hass?.states[e] ?? r(), i = Number(n?.attributes.queue_size), a = String(n?.attributes.media_content_id ?? "");
			return this._qd = {
				...this._qd,
				[e]: t ? {
					size: i,
					at: Date.now(),
					items: t,
					busy: !1,
					...$c(n, t) < 0 ? { miss: a } : {}
				} : {
					size: i,
					at: Date.now(),
					items: this._qd[e]?.items ?? null,
					busy: !1,
					failed: !0
				}
			}, this.requestUpdate(), t;
		});
	}
	_qBtn(e) {
		return this._qOf(e) ? D`<button class="mib mql" aria-label="Playlist" aria-haspopup="dialog" @click=${() => this._qOpen(e)}>${$("list", !0)}</button>` : k;
	}
	_qOpen(e) {
		this._qPlaced = !1, this._mq = { key: e.key };
	}
	_qNothing = (e) => {
		let t = e.composedPath().some((e) => e instanceof Element && (e.tagName === "BUTTON" || e.classList.contains("ql")));
		Date.now() < this._qNoClick || t || this._qClose();
	};
	_qClose = () => {
		this._qCancel(), this._mq = null;
	};
	_qPlace() {
		if (!this._mq) return;
		let e = this.renderRoot.querySelector(".ql");
		if (!e) {
			this._mq = null;
			return;
		}
		if (this._qPlaced) return;
		this._qPlaced = !0;
		let t = [...e.querySelectorAll(".qr")], n = parseFloat(getComputedStyle(e).rowGap) || 0, r = t.findIndex((e) => e.classList.contains("now")), i = 0;
		for (let e = 0; e < r - 1; e++) i += t[e].offsetHeight + n;
		e.scrollTop = Math.max(0, i), this.renderRoot.querySelector(".qwin")?.focus({ preventScroll: !0 });
	}
	_qWin(e) {
		let t = this._mq, n = t ? this._mlast.find((e) => e.key === t.key) : void 0, r = n ? this._qOf(n) : null;
		if (!t || !n || !r) return k;
		let { items: i, now: a } = r, o = this._pend[`mq:${n.lead}`], s = Date.now(), c = this._qMover(n.lead), l = n.rooms.map((e) => e.name).join(", ");
		return D`<div class="qscrim" @click=${this._qClose}></div>
      <div class="qwin" role="dialog" aria-modal="true" aria-label=${`Playlist, ${l}`} tabindex="-1" style=${e} @contextmenu=${(e) => e.preventDefault()} @click=${this._qNothing}>
        <div class="qhead"><b>${l}</b></div>
        <div class="ql" role="list" @pointerdown=${this._qDown}>
          ${Qe(i.map((e, t) => ({
			it: e,
			i: t
		})), (e) => `${kd(e.it)}|${e.i}`, ({ it: e, i: t }) => {
			if (t === a) return D`<div class="qr now" role="listitem" data-qi=${t} aria-current="true">
                  ${this._mart(n)}<span class="qtx"><b>${e.title}</b>${e.artist ? D`<i>${e.artist}</i>` : k}</span>${n.pp === !1 ? k : this._mpp(n)}
                </div>`;
			let r = this._qGone.find((t) => t.lead === n.lead && t.uri === kd(e)), i = (this._qFail[`${n.lead}|${kd(e)}`] ?? 0) > s || !!o?.failed && o.want === kd(e), l = !!o && !o.failed && o.want === kd(e);
			return D`<div class="qr ${t < a ? "past" : ""} ${r ? "gone" : ""} ${r?.out ? "out" : ""} ${l ? "pend" : ""}" role="listitem" data-qi=${t}>
                ${c ? D`<span class="qgrip" aria-hidden="true">${$("grip", !0)}</span>` : k}
                <button class="qplay" aria-label=${`${e.title}${e.artist ? `, ${e.artist}` : ""}${r ? ", removed" : ""}`} @click=${() => this._qTap(n, t)}>
                  <b>${i ? "No answer" : e.title}</b>${e.artist ? D`<i>${e.artist}</i>` : k}
                </button>
                <button class="qx" aria-label=${`${r ? "Keep" : "Remove"} ${e.title}`} ?disabled=${!!r?.out} @click=${() => this._qX(n, t)}>${$(r ? "undo" : "close", !0)}</button>
              </div>`;
		})}
        </div>
      </div>`;
	}
	_qTap(e, t) {
		if (Date.now() < this._qNoClick) return;
		let n = this._qOf(e), r = n?.items[t];
		if (!n || !r || t === n.now) return;
		if (this._qGone.some((t) => t.lead === e.lead && t.uri === kd(r))) return this._qX(e, t);
		let i = e.lead, a = this._maQ(i);
		if (a) return this._run(`mq:${i}`, i, kd(r), [{
			domain: qc(this.hass, "ma_play") ?? "hearth_queue",
			service: "ma_play",
			data: {
				queue_id: a.qid,
				index: t
			},
			done: (e) => e[i]?.state === "playing" && e[i]?.attributes.media_title === r.title
		}]);
		this._run(`mq:${i}`, i, r.uri, [{
			domain: "sonos",
			service: "play_queue",
			data: {
				entity_id: i,
				queue_position: t
			},
			done: (e) => e[i]?.state === "playing" && e[i]?.attributes.media_content_id === r.uri
		}]);
	}
	_qX(e, t) {
		if (Date.now() < this._qNoClick) return;
		let n = this._qOf(e)?.items[t];
		if (!n) return;
		let r = this._qGone.find((t) => t.lead === e.lead && t.uri === kd(n));
		if (!r) return this._qRemove(e.lead, t, kd(n));
		r.out || (clearTimeout(r.timer), this._qGone = this._qGone.filter((e) => e !== r), this.requestUpdate());
	}
	_qRemove(e, t, n) {
		let r = {
			lead: e,
			uri: n,
			pos: t
		};
		r.timer = window.setTimeout(() => {
			r.out = !0, this.requestUpdate(), this._qFetch(e).then((t) => {
				let i = this._maQ(e);
				if (i) return t?.some((e) => e.id === n) ? this.hass?.callService?.(qc(this.hass, "ma_remove") ?? "hearth_queue", "ma_remove", {
					queue_id: i.qid,
					item_id: n
				}).then(() => new Promise((e) => setTimeout(e, 400))) : void 0;
				let a = t ? tl(t, n, r.pos) : -1;
				if (!(a < 0)) return this.hass?.callService?.("sonos", "remove_from_queue", {
					entity_id: e,
					queue_position: a
				}).then(() => new Promise((e) => setTimeout(e, 400)));
			}).then(() => this._qFetch(e)).catch(() => {
				this._qFail = {
					...this._qFail,
					[`${e}|${n}`]: Date.now() + 1e4
				}, setTimeout(() => this.requestUpdate(), 10050);
			}).finally(() => {
				this._qGone = this._qGone.filter((e) => e !== r), this.requestUpdate();
			});
		}, Ed), this._qGone = [...this._qGone, r], this.requestUpdate();
	}
	_qDown = (e) => {
		if (e.button !== 0 || this._qp) return;
		let t = e.target, n = t.closest(".qr"), r = this._mlast.find((e) => e.key === this._mq?.key);
		if (!n || !r || !this._qMover(r.lead) || n.classList.contains("now") || n.classList.contains("gone") || t.closest(".qx") || !t.closest(".qgrip") && e.pointerType !== "mouse") return;
		let i = Number(n.dataset.qi);
		this._qp = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			cy: e.clientY,
			i,
			to: i,
			lead: r.lead,
			drag: !1,
			list: e.currentTarget,
			rows: [],
			mid: [],
			h: [],
			gap: 0,
			s0: 0
		}, window.addEventListener("pointermove", this._qMove, !0), window.addEventListener("pointerup", this._qUp, !0), window.addEventListener("pointercancel", this._qCancel, !0);
	};
	_qMove = (e) => {
		let t = this._qp;
		if (t && e.pointerId === t.id) {
			if (t.cy = e.clientY, !t.drag) {
				if (Math.hypot(e.clientX - t.x, e.clientY - t.y) <= 8) return;
				t.drag = !0, this._qNoClick = Date.now() + 6e4, t.rows = [...t.list.querySelectorAll(".qr")], t.gap = parseFloat(getComputedStyle(t.list).rowGap) || 0;
				let n = 0;
				t.h = t.rows.map((e) => e.offsetHeight), t.mid = t.h.map((e) => {
					let r = n + e / 2;
					return n += e + t.gap, r;
				}), t.s0 = t.list.scrollTop, t.rows.forEach((e) => e.classList.add("moving")), t.rows[t.i]?.classList.add("lifted");
				try {
					t.rows[t.i]?.setPointerCapture(e.pointerId);
				} catch {}
				let r = () => {
					if (this._qp !== t || !t.drag) return;
					let e = t.list.getBoundingClientRect(), n = t.list.scrollTop;
					t.cy < e.top + Dd ? t.list.scrollTop = n - Od : t.cy > e.bottom - Dd && (t.list.scrollTop = n + Od), t.list.scrollTop !== n && this._qLay(t), t.raf = requestAnimationFrame(r);
				};
				t.raf = requestAnimationFrame(r);
			}
			e.preventDefault(), this._qLay(t);
		}
	};
	_qDy(e) {
		let t = e.rows.length, n = e.cy - e.y + (e.list.scrollTop - e.s0), r = e.mid[e.i] - e.h[e.i] / 2, i = e.mid[t - 1] + e.h[t - 1] / 2;
		return Math.max(-r, Math.min(i - r - e.h[e.i], n));
	}
	_qLay(e) {
		let t = this._qDy(e), n = e.mid[e.i] + t, r = e.h[e.i] / 2, i = e.i;
		for (let t = e.i + 1; t < e.rows.length; t++) n + r > e.mid[t] && (i = t);
		for (let t = e.i - 1; t >= 0; t--) n - r < e.mid[t] && (i = t);
		e.to = i;
		let a = e.h[e.i] + e.gap;
		e.rows.forEach((n, r) => {
			r === e.i ? n.style.transform = `translateY(${t}px)` : n.style.transform = e.i < i && r > e.i && r <= i ? `translateY(${-a}px)` : e.i > i && r < e.i && r >= i ? `translateY(${a}px)` : "";
		});
	}
	_qUp = (e) => {
		let t = this._qp;
		if (t && e.pointerId === t.id) {
			if (t.drag) {
				this._qNoClick = Date.now() + 250, this._suppress = Date.now() + 250;
				let e = t.rows[t.i], n = 0;
				for (let e = Math.min(t.i, t.to); e <= Math.max(t.i, t.to); e++) e !== t.i && (n += (t.h[e] + t.gap) * (t.to > t.i ? 1 : -1));
				let r = () => this._qDrop(t.lead, t.i, t.to);
				this._qEnd(!0), e && !matchMedia("(prefers-reduced-motion: reduce)").matches ? e.animate([{ transform: e.style.transform || "none" }, { transform: `translateY(${n}px)` }], {
					duration: 120,
					easing: "ease-out",
					fill: "forwards"
				}).finished.then(r, r) : r();
			} else this._qEnd();
		}
	};
	_qCancel = (e) => {
		if (e && this._qp && e.pointerId !== this._qp.id) return;
		let t = this._qp?.drag;
		this._qEnd(), t && this._qClear();
	};
	_qEnd(e = !1) {
		window.removeEventListener("pointermove", this._qMove, !0), window.removeEventListener("pointerup", this._qUp, !0), window.removeEventListener("pointercancel", this._qCancel, !0), this._qp?.raf && cancelAnimationFrame(this._qp.raf), this._qp && (this._qp.drag = e && this._qp.drag), e || (this._qp = null);
	}
	_qClear() {
		for (let e of this.renderRoot.querySelectorAll(".qr")) e.getAnimations().forEach((e) => e.cancel()), e.style.transform = "", e.classList.remove("moving", "lifted");
	}
	_qDrop(e, t, n) {
		this._qp = null;
		let r = this._qd[e], i = r?.items?.[t];
		if (r?.items && t !== n && (this._qd = {
			...this._qd,
			[e]: {
				...r,
				items: el(r.items, t, n)
			}
		}), this.requestUpdate(), this.updateComplete.then(() => this._qClear()), !i || t === n || !this.hass?.callService) return;
		let a = this._maQ(e);
		this.hass.callService(qc(this.hass, a ? "ma_move" : "move") ?? "hearth_queue", a ? "ma_move" : "move", a ? {
			queue_id: a.qid,
			item_id: i.id,
			shift: n - t
		} : {
			entity_id: e,
			from_position: t,
			to_position: n
		}).then(() => new Promise((e) => setTimeout(e, 400))).then(() => this._qFetch(e)).catch(() => (this._qFail = {
			...this._qFail,
			[`${e}|${kd(i)}`]: Date.now() + 1e4
		}, setTimeout(() => this.requestUpdate(), 10050), this._qFetch(e)));
	}
}, jd = "hearth-sleep", Md = "hearth-sleep-last";
function Nd(e) {
	try {
		return localStorage.getItem(e);
	} catch {
		return null;
	}
}
function Pd(e, t) {
	try {
		localStorage.setItem(e, t);
	} catch {}
}
var Fd = class extends Ad {
	_sleep = Bl(Nd(jd), Date.now());
	_sleepLast = Number(Nd(Md)) || 30;
	_sleepAt = 0;
	_sleepHold;
	_sleepDown = null;
	_sleepReads() {
		return !!qc(this.hass, "sleep");
	}
	_sleeps(e) {
		return !!this.hass && Q(this.hass, this._cfg, e.lead);
	}
	_sleepOf(e) {
		return Il(this._sleep[e], Date.now());
	}
	_sleepKeep(e) {
		this._sleep = e, this._sleepReads() || Pd(jd, JSON.stringify(e)), this.requestUpdate();
	}
	_wantSleep() {
		if (this._open !== "music" || !this._sleepReads() || Date.now() - this._sleepAt < 6e4) return;
		let e = this._mlast.filter((e) => e.kind === "music" && this._sleeps(e)).map((e) => e.lead);
		e.length && (this._sleepAt = Date.now(), this.hass?.callWS?.({
			type: "call_service",
			domain: qc(this.hass, "sleep") ?? "hearth_queue",
			service: "sleep",
			service_data: { entity_id: e },
			return_response: !0
		}).then((e) => {
			let t = zl(e?.response, Date.now()), n = { ...this._sleep };
			for (let [e, r] of Object.entries(t)) (!this._pend[`sleep:${e}`] || this._pend[`sleep:${e}`].failed) && (r === null ? delete n[e] : n[e] = r);
			this._sleepKeep(n);
		}).catch(() => {}));
	}
	_sleepSet(e, t) {
		let n = `sleep:${e}`, r = this.hass, i = this._pend[n];
		if (!r?.callService) return;
		clearTimeout(i?.timer);
		let a = this._sleep[e], o = { ...this._sleep };
		t ? (o[e] = Date.now() + t * 6e4, this._sleepLast = t, Pd(Md, String(t))) : delete o[e], this._sleepKeep(o);
		let s = () => {
			let t = { ...this._sleep };
			a === void 0 ? delete t[e] : t[e] = a, this._sleepKeep(t);
		}, c = window.setTimeout(() => {
			s(), this._fail(n);
		}, this._cfg.waits.media_player * 1e3);
		this._pend = {
			...this._pend,
			[n]: {
				entity: e,
				want: "sleep",
				failed: !1,
				timer: c
			}
		}, r.callService("sonos", t ? "set_sleep_timer" : "clear_sleep_timer", t ? {
			entity_id: e,
			sleep_time: t * 60
		} : { entity_id: e }).then(() => {
			let e = this._pend[n];
			if (!e || e.failed || e.timer !== c) return;
			clearTimeout(e.timer);
			let t = { ...this._pend };
			delete t[n], this._pend = t, this._sleepAt = 0;
		}).catch(() => {
			let e = this._pend[n];
			e && !e.failed && e.timer === c && (s(), this._fail(n));
		});
	}
	_sleepTap(e) {
		this._sleepSet(e, this._sleepOf(e) === null ? this._sleepLast : 0);
	}
	_sleepMenu(e, t, n, r) {
		if (this._menu) return;
		let i = this.renderRoot.querySelector(".hearth")?.getBoundingClientRect();
		if (!i) return;
		let a = this._sleepOf(e.lead), o = a === null ? null : Fl.find((e) => e >= a) ?? null, s = Fl.map((t) => ({
			label: Rl(t),
			on: t === o,
			act: () => this._sleepSet(e.lead, t)
		}));
		this._menu = {
			id: ++this._menuSeq,
			x: t - i.left,
			y: n - i.top,
			items: a === null ? s : [...s, {
				label: "Off",
				act: () => this._sleepSet(e.lead, 0)
			}]
		}, this._focusMenu = r;
	}
	_moon(e, t) {
		let n = this._sleepOf(e.lead), r = this._pend[`sleep:${e.lead}`], i = !!r && !r.failed, a = e.rooms.map((e) => e.name).join(", "), o = n === null ? null : Ll(n);
		return D`<button
      class="mib mmoon ${t ? "hm" : ""} ${n === null ? "" : "set"} ${o && o.length > 2 ? "long" : ""} ${i ? "pend" : ""}"
      aria-label=${n === null ? `${a}: sleep` : `${a}: sleep in ${n} minutes. Turn off`}
      aria-busy=${String(i)}
      @pointerdown=${(t) => {
			t.button === 0 && (t.stopPropagation(), clearTimeout(this._sleepHold), this._sleepDown = {
				x: t.clientX,
				y: t.clientY
			}, this._sleepHold = window.setTimeout(() => {
				this._sleepHold = void 0;
				let t = this._sleepDown;
				this._sleepDown = null, t && (this._suppress = Date.now() + 6e4, this._sleepMenu(e, t.x, t.y, !1));
			}, this._cfg.hold * 1e3));
		}}
      @pointermove=${(e) => {
			let t = this._sleepDown;
			t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8 && this._sleepUp();
		}}
      @pointerup=${this._sleepUp}
      @pointercancel=${this._sleepUp}
      @contextmenu=${(t) => {
			if (t.preventDefault(), t.stopPropagation(), this._sleepUp(), this._menu) return;
			let { clientX: n, clientY: r } = t, i = !n && !r;
			if (i) {
				let e = t.currentTarget.getBoundingClientRect();
				n = e.left + e.width / 2, r = e.top + e.height / 2;
			}
			this._sleepMenu(e, n, r, i);
		}}
      @click=${() => this._sleepTap(e.lead)}
    >
      ${t || n === null ? $("sleep", !0) : k}${o === null ? k : D`<span>${o}</span>`}
    </button>`;
	}
	_sleepUp = () => {
		clearTimeout(this._sleepHold), this._sleepHold = void 0, this._sleepDown = null;
	};
}, Id = 150, Ld = 4e3, Rd = 3e3, zd = class extends Fd {
	_favBasic = {};
	_basicNext = null;
	_keepTook(e) {
		let t = null;
		for (let [n, r] of Object.entries(this._took)) {
			let i = this._pend[r.key];
			if (i && !i.failed) continue;
			let a = Kc(e[n]), o = !!i?.failed || a === null || r.sig !== null && a !== r.sig;
			(o || r.sig === null) && (t ??= { ...this._took }, o ? delete t[n] : t[n] = {
				...r,
				sig: a
			});
		}
		t && (this._took = t);
	}
	_favs(e) {
		if (e && !Q(this.hass, this._cfg, e)) return Rc([], this._favBasic[Fa(this.hass, this._cfg, e)]?.items ?? null);
		let t = Wa(this.hass, this._cfg, e), n = this._favIds;
		return Rc(t, n && n.sig === t.join("\n") ? n.items : null);
	}
	_wantFavs() {
		let e = this.hass;
		if (!e?.callWS || this._inflight.has("favs")) return;
		let t = [this._cfg.play_room, ...this._cfg.entities.players.map((e) => e.entity)];
		this._wantBasic(t);
		let n = t.find((t) => Q(e, this._cfg, t) && Ha(R(e, t)).length);
		if (!n) return;
		let r = Ha(R(e, n)).join("\n"), i = this._favIds;
		if (i && i.sig === r && !this._favStale && (i.items || Date.now() - i.at < 3e5)) return;
		this._favStale = !1, this._inflight.add("favs");
		let a = (t, r) => e.callWS({
			type: "media_player/browse_media",
			entity_id: n,
			media_content_type: t,
			media_content_id: r
		});
		a("favorites", "").then((e) => Promise.all((e?.children ?? []).filter((e) => e.media_content_type === "favorites_folder").map((e) => a("favorites_folder", e.media_content_id).then((t) => ({
			cls: e.media_content_id,
			node: t
		}))))).then((e) => {
			let t = Lc(e);
			return t.length ? t : null;
		}).catch(() => null).then((e) => {
			this._inflight.delete("favs"), this._favNext = {
				sig: r,
				at: Date.now(),
				items: e
			}, this._favApply();
		});
	}
	_wantBasic(e) {
		let t = this.hass;
		if (!t?.callWS) return;
		let n = /* @__PURE__ */ new Map();
		for (let r of e) {
			if (!r || Q(t, this._cfg, r) || !R(t, r) || !Ia(t, r, Pa.BROWSE) || !Ia(t, r, Pa.PLAY_MEDIA)) continue;
			let e = Fa(t, this._cfg, r);
			n.has(e) || n.set(e, r);
		}
		for (let [e, r] of n) {
			let n = `bfavs:${e}`, i = this._basicNext?.[e] ?? this._favBasic[e];
			if (this._inflight.has(n) || i && Date.now() - i.at < 3e5) continue;
			this._inflight.add(n);
			let a = (e, n) => t.callWS({
				type: "media_player/browse_media",
				entity_id: r,
				...e === void 0 ? {} : {
					media_content_type: e,
					media_content_id: n ?? ""
				}
			});
			a().then((e) => {
				let t = Pc(e);
				return t ? a(t.media_content_type, t.media_content_id).then((e) => Promise.all((e?.children ?? []).filter((e) => !e.can_play && e.can_expand).slice(0, 6).map((e) => a(e.media_content_type, e.media_content_id).catch(() => null))).then((t) => Fc([e, ...t]))) : [];
			}).catch(() => null).then((t) => {
				this._inflight.delete(n), this._basicNext = {
					...this._basicNext ?? this._favBasic,
					[e]: {
						at: Date.now(),
						items: t && t.length ? t : null
					}
				}, this._favApply();
			});
		}
	}
	_favApply() {
		!this._favNext && !this._basicNext || this._open === "music" && (this._g || this._mfavs) || (this._favNext && (this._favIds = this._favNext), this._basicNext && (this._favBasic = this._basicNext), this._favNext = null, this._basicNext = null, this.requestUpdate());
	}
	_tookOn(e, t) {
		let n = this._took[e];
		return !!n && n.sig !== null && (n.id && t.id ? n.id === t.id : n.name === t.name);
	}
	_isOn(e, t, n) {
		let r = this._took[e];
		return r && r.sig !== null ? r.id && n.id ? r.id === n.id : r.name === n.name : t;
	}
	_favTap(e, t, n, r) {
		let i = this.hass;
		if (!i) return;
		let a = `fav:${e}:${t.id ?? t.name}`, o = this._pend[a];
		if (o && !o.failed) return;
		let s = i.states[e], c = this._took[e], l = !!c && c.sig !== null && (c.id && t.id ? c.id === t.id : c.name === t.name), u = Q(i, this._cfg, e);
		if (l && c.back) {
			let t = c.back;
			return this._took = {
				...this._took,
				[e]: {
					...c,
					back: null
				}
			}, !u && !Ia(i, e, Pa.PAUSE) ? this._call(a, e, "media_player", "media_stop", {}, "idle", ud) : this._run(a, e, t.how === "restore" ? t.was : t.how === "pause" ? "paused" : "playing", Gc(e, t, ro(s)));
		}
		if (n && !r) return s?.state === "playing" ? this._call(a, e, "media_player", "media_pause", {}, "paused", ud) : this._call(a, e, "media_player", "media_play", {}, "playing", ld);
		if (t.ma) {
			let n = cl(i, e);
			if (!n) return;
			let o = vl(n, e, t, s), c = r ? Za(i, e, r, t, (t) => Ra(i, this._cfg, e, t)).slice(0, -1) : [];
			return this._took = {
				...this._took,
				[e]: {
					id: t.id,
					name: t.name,
					back: { how: "pause" },
					sig: null,
					key: a
				}
			}, this._run(a, e, "playing", [...c, o]);
		}
		let d = u ? Bc(s, this._favs(e), t, !!r, c && c.sig !== null ? c : null) : { how: "pause" }, f = r ? Za(i, e, r, t, (t) => Ra(i, this._cfg, e, t)) : [Uc(e, t, ld(s) ? ro(s) : null)];
		this._took = {
			...this._took,
			[e]: {
				id: t.id,
				name: t.name,
				back: d,
				sig: null,
				key: a
			}
		}, this._run(a, e, "playing", d.how === "restore" ? [Wc(e), ...f] : f);
	}
	_playTap(e) {
		let t = e.entity, n = `play:${t}`;
		if (e.playing) return this._call(n, t, "media_player", "media_pause", {}, "paused", ud);
		let r = this._target(), i = !e.loaded && this.hass ? r ? {
			target: r.lead,
			ids: r.rooms.flatMap((e) => e.ids)
		} : Ja(this.hass, this._cfg) : void 0, a = i ? this._favs(i.target)[0] : void 0;
		if (i && a) return this._run(n, i.target, "playing", Za(this.hass, i.target, i.ids, a, (e) => Ra(this.hass, this._cfg, i.target, e)));
		this._call(n, t, "media_player", "media_play", {}, "playing", ld);
	}
	_skip(e, t) {
		let n = ro(this.hass?.states[e]), r = t === "next" ? "media_next_track" : "media_previous_track", i = (this.hass && ll(this.hass, e)) ?? e;
		this._run(`skip:${e}`, e, t, [{
			domain: "media_player",
			service: r,
			data: { entity_id: i },
			done: (t) => !!t[e] && ro(t[e]) !== n
		}]);
	}
	_said(e) {
		return e.key === "music" && (this._pend[`play:${e.entity}`]?.failed || this._pend[`skip:${e.entity}`]?.failed) ? "No answer" : e.sub;
	}
	_mcards(e) {
		let t = this.hass, n = Do(this._cfg);
		this._moves = this._moves.filter((e) => this._pend[e.key]);
		let r = this._moves.filter((e) => !this._pend[e.key].failed), i = Oo(t, this._cfg, this._now, this._asked), a = (e, t) => i.some((n) => n.rooms.some((t) => t.name === e) && n.rooms.some((e) => e.name === t));
		for (let e of new Set(this._moves.filter((e) => !e.back && this._pend[e.key].failed).map((e) => e.key))) {
			let t = this._moves.filter((t) => t.key === e);
			t.forEach((e) => e.back = !0);
			let n = t[0].was, r = t.filter((e) => e.to === null || !a(e.room, e.to)).map((e) => e.room);
			n && this._mmem && r.length && (this._mmem = Ao(this._mmem, n, r));
		}
		let o = this._mLevel;
		this._mLevel = void 0;
		let { cards: s, mem: c } = Po(ko(i, r, n), this._mmem, n, this._rail ? {
			...o === void 0 ? {} : { level: o },
			fill: this._mKeep
		} : {});
		this._mmem = c, this._mlast = s;
		let l = (e) => e ? s.find((t) => t.key === e) ?? s.find((t) => t.rooms.some((t) => t.name === e)) : void 0, u = (e) => s.find((t) => t.lead === e || t.rooms.some((t) => t.ids.includes(e))), d = (e) => e && e.kind !== "tv" ? e : void 0, f = l(this._mark) ?? (this._cfg.wall ? d(u(this._cfg.play_room)) : void 0) ?? d(e.loaded ? u(e.entity) : void 0) ?? d(u(this._cfg.play_room)) ?? s.find((e) => e.kind !== "tv") ?? s[0] ?? null;
		this._markNow = f?.key ?? null;
		let p = _l(this._favs(f?.lead ?? this._cfg.play_room), this._recentList(), this._mcols(this._rail), this._maHere(f?.lead ?? this._cfg.play_room));
		return this._mfavList = p, {
			cards: s,
			mark: f,
			favs: p
		};
	}
	_target() {
		if (!this._mark || !this.hass) return null;
		let e = Oo(this.hass, this._cfg, this._now, this._asked);
		return e.find((e) => e.key === this._mark) ?? e.find((e) => e.rooms.some((e) => e.name === this._mark)) ?? null;
	}
	_mcols(e) {
		return Io(e ? this._w - 20 - (this._tall ? 0 : 370) - 28 : this._w - 20 - 28);
	}
	_musicOpen(e, t) {
		let { cards: n, mark: r, favs: i } = this._mcards(e), a = this._mf, o = t ? a.lv : a.lv === "M" ? "W" : a.lv, s = this._mcols(t);
		this._mModelSig = [
			n.map((e) => `${e.kind}:${e.rooms.map((e) => (this._pend[`vol:${e.name}`]?.failed || this._pend[`mute:${e.name}`]?.failed || this._roomPend(e.name) === "failed" ? "No answer" : e.name) + (e.muted ? "~" : "")).join(",")}`).join(";"),
			i.length,
			s
		].join("|");
		let c = (e) => Qe(e, (e) => e.key, (e) => this._mcard(e, o, t, e === r)), l = t ? D`<div class="mcols">${[0, 1].map((e) => D`<div class="mcol">${c(n.filter((t) => t.col === e))}</div>`)}</div>` : D`<div class="mlist">${c(n)}</div>`;
		return D`${t ? k : this._mhead(e, r)}
      <div
        class="mu ${this._mfavs ? "more" : ""} ${this._drag ? "dragging" : ""} ${o === "X" ? "gx" : o === "L" ? "gl" : ""}"
        @click=${this._muTap}
        @pointerdown=${this._pdown}
        @touchmove=${{
			handleEvent: this._tslide,
			passive: !1
		}}
        @contextmenu=${this._ctx}
      >
        <div class="mcards">${l}</div>
        ${this._mstrip(i, r, a.rows, s)} ${this._mfavs ? this._mraised(i, r, a.rows, s) : k}
        ${this._ms ? this._msPanel(r) : k}
      </div>`;
	}
	_mhead(e, t) {
		let n = this._said(e);
		return D`<div class="mhrow">
      <button class="mhead" aria-expanded="true" aria-label=${[
			e.name,
			e.head,
			n,
			"Close"
		].filter(Boolean).join(". ")} @click=${this._close}>
        <span class="name">${e.name}</span>${e.tone === "trouble" ? D`<b class="mtrouble">${e.head}</b>` : k}
      </button>
      ${t?.kind === "music" && this._sleeps(t) ? this._moon(t, !0) : k}
    </div>`;
	}
	_muTap = (e) => {
		e.target.closest("button, input, label, .mrail, .mlsc") || (this._ms ? this._msClose() : this._mfavs ? this._mfavs = !1 : this._vol ? this._vol = null : this._close());
	};
	_mcard(e, t, n, r) {
		let i = e.rooms.length > 1, a = t === "F", o = n && (t === "W" || t === "L" || t === "X"), s = i && !o, c = s ? e.rooms.find((e) => e.name === this._vol) : void 0, l = e.rooms[0], u = () => this._mline(e, c ?? (i ? null : l)), d = !!e.muted && i && !a && !c, f = () => D`<div class="mchips">${e.rooms.map((t) => this._mchip(e, t, s, !d))}</div>`, p = (t) => D`<div class="mrrow">${this._mchip(e, t, !1, !d)}${this._mslider(e, t)}</div>`, m = k, h;
		if (e.kind !== "idle") {
			let t = this._pend[`play:${e.lead}`]?.failed || this._pend[`skip:${e.lead}`]?.failed || this._pend[`sleep:${e.lead}`]?.failed || this._pend[`every:${e.key}`]?.failed || this._pend[`group:${e.key}`]?.failed;
			m = D`<div class="mtop">
        <div class="mchead">
          ${a && !i ? this._mchip(e, l, !1) : this._mart(e)}
          <span class="mct"
            >${a ? D`<b>${t ? "No answer" : e.title}</b>${this._mslider(e, c ?? (i ? null : l))}` : D`<b>${t ? "No answer" : e.title}</b>${e.artist ? D`<i>${e.artist}</i>` : k}`}</span
          >
        </div>
        ${e.kind === "music" ? D`${this._qBtn(e)}${n && this._sleeps(e) ? this._moon(e, !1) : k}${n && e.prev ? this._mskip(e, "prev") : k}${e.next ? this._mskip(e, "next") : k}${e.pp === !1 ? k : this._mpp(e, !n && !r)}` : k}
      </div>`, h = a ? i ? f() : k : o ? D`${i ? u() : k}${e.rooms.map(p)}` : i ? D`${u()}${f()}` : p(l);
		} else h = i ? o ? D`${u()}${e.rooms.map(p)}` : D`${u()}${f()}` : p(l);
		let g = e.kind === "idle" ? "quiet" : e.kind === "tv" ? "the TV's sound" : `${e.title}${e.playing ? "" : ", paused"}`, _ = this._drag?.target === e.key, v = this._drag?.group === e.key;
		return D`<div class="mcard k-${e.kind} ${r ? "mk" : ""} ${e.playing ? "playing" : ""} ${_ ? "target" : ""} ${v ? "lift" : ""}" data-key=${`c:${e.key}`} data-card=${e.key}>
      <button
        class="chit"
        aria-pressed=${String(r)}
        aria-label=${`${e.rooms.map((e) => e.name).join(", ")}: ${g}. ${r ? "Favorites play here" : "Play favorites here"}`}
        @click=${() => this._markTap(e)}
      ></button>
      ${m}${h}
    </div>`;
	}
	_mart(e) {
		return D`<span class="mart">${$(e.kind === "tv" ? "tv" : "note", !0)}${this._art(e.cover)}</span>`;
	}
	_art(e) {
		if (!e) return k;
		let t = e;
		try {
			t = new URL(e, location.origin).href;
		} catch {
			return k;
		}
		return D`<img
      class="art"
      src=${t}
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
      @load=${(e) => e.target.classList.remove("gone")}
      @error=${(e) => e.target.classList.add("gone")}
    />`;
	}
	_mpp(e, t = !1) {
		let n = `play:${e.lead}`, r = this._pend[n], i = !!r && !r.failed, a = t ? this._sleepOf(e.lead) : null;
		return D`<button
      class="mpp ${i ? "pend" : ""}"
      aria-label=${`${i ? r.want === "playing" ? "Starting" : "Pausing" : e.playing ? "Pause" : "Play"}${a === null ? "" : `. Sleeps in ${a} minutes`}`}
      aria-busy=${String(i)}
      @click=${() => this._run(n, e.lead, e.playing ? "paused" : "playing", [eo(e.lead, !e.playing, e.playing || !this.hass ? null : ll(this.hass, e.lead))])}
    >
      ${$(e.playing ? "pause" : "play", !0)}${a === null ? k : D`<i class="mzz">${$("sleep", !0)}</i>`}
    </button>`;
	}
	_mskip(e, t) {
		let n = this._pend[`skip:${e.lead}`], r = !!n && !n.failed && n.want === t;
		return D`<button
      class="mib ${t === "prev" ? "mprev" : ""} ${r ? "pend" : ""}"
      aria-label=${t === "next" ? "Next track" : "Previous track"}
      aria-busy=${String(r)}
      @click=${() => this._skip(e.lead, t)}
    >
      ${$(t, !0)}
    </button>`;
	}
	_mchip(e, t, n, r = !0) {
		let i = n && this._vol === t.name, a = t.offline && (e.kind === "idle" || !t.live.length), o = this._roomPend(t.name), s = this._pend[`vol:${t.name}`]?.failed || this._pend[`mute:${t.name}`]?.failed || o === "failed", c = !!t.moving || o === "busy", l = !!t.lost && !t.live.length, u = `${a ? `${t.name}, not answering. ${t.asked ? "Stop asking" : "Ask for it"}` : l ? `${t.name}, no data` : n ? `${t.name}. ${i ? "Volume of all rooms" : "Its volume"}` : t.name}${t.muted ? ", muted" : ""}`;
		return D`<button
      class="mchip ${i ? "lent" : ""} ${t.offline || l ? "none" : ""} ${t.asked ? "asked" : ""} ${c ? "pend" : ""} ${this._drag?.room === t.name ? "lift" : ""}"
      data-key=${`r:${t.name}`}
      data-room=${t.name}
      aria-label=${u}
      aria-pressed=${String(a ? t.asked : i)}
      aria-busy=${String(c)}
      @click=${() => this._chipTap(e, t, n)}
    >
      ${s ? "No answer" : t.name}${t.muted && r && !s ? $("sound", !1) : k}
    </button>`;
	}
	_chipTap(e, t, n) {
		if (t.offline && (e.kind === "idle" || !t.live.length)) this._asked = t.asked ? this._asked.filter((e) => e !== t.name) : [...this._asked, t.name];
		else {
			if (t.lost && !t.live.length) return this._more(t.ids[0]);
			if (!n) return this._markTap(e);
			this._vol = this._vol === t.name ? null : t.name, this._markNow !== e.key && this._markTap(e), this._mfavs = !1;
		}
	}
	_markTap(e) {
		this._mfavs = !1, this._markNow === e.key ? this._markPrev && this._markPrev !== e.key && this._mlast.some((e) => e.key === this._markPrev || e.rooms.some((e) => e.name === this._markPrev)) && (this._mark = this._markPrev, this._markPrev = e.key) : (this._markPrev = this._markNow, this._mark = e.key);
	}
	_mline(e, t) {
		let n = !t && (this._pend[`gvol:${e.key}`]?.failed || this._pend[`mute:${e.key}`]?.failed);
		return D`<label class="mvl">${(t && e.rooms.length > 1 ? D`<span class="mvn w"><b>${t.name}</b>${Do(this._cfg).map((e) => D`<i aria-hidden="true">${e}</i>`)}</span>` : null) ?? (n ? D`<span class="mvn">No answer</span>` : this._mmute(e, t))}${this._mslider(e, t)}</label>`;
	}
	_mmute(e, t) {
		let n = t ? !!t.muted : !!e.muted, r = this._pend[`mute:${t ? t.name : e.key}`], i = !!r && !r.failed, a = t ? t.name : e.rooms.length > 1 ? "every room" : e.rooms[0].name;
		return D`<button
      class="mmute ${i ? "pend" : ""} ${n ? "on" : ""}"
      aria-pressed=${String(n)}
      aria-label=${`${n ? "Unmute" : "Mute"} ${a}`}
      aria-busy=${String(i)}
      @click=${(n) => {
			n.preventDefault(), this._mute(e, t);
		}}
    >
      ${$("sound", !n)}
    </button>`;
	}
	_mute(e, t) {
		let n = (t ? [t] : e.rooms).flatMap((e) => e.live);
		if (!n.length) return;
		let r = !(t ? t.muted : e.muted);
		this._run(`mute:${t ? t.name : e.key}`, n[0], String(r), [no(n, r)]);
	}
	_mslider(e, t) {
		let n = t ? `vol:${t.name}` : `gvol:${e.key}`, r = this._pend[n], i = !!r && !r.failed, a = t ? t.volume : e.volume, o = Math.round((i ? Number(r.want) : a ?? 0) * 100), s = t ? !!t.muted : !!e.muted;
		return D`<input
      type="range"
      class="mvs ${i ? "pend" : ""} ${s ? "muted" : ""}"
      min="0"
      max="100"
      step="1"
      .value=${String(o)}
      ?disabled=${a === null}
      aria-label=${`Volume, ${t ? t.name : "all rooms"}${s ? ", muted" : ""}`}
      aria-busy=${String(i)}
      @change=${(n) => this._volSet(e, t, Number(n.target.value))}
    />`;
	}
	_volSet(e, t, n) {
		let r = Math.max(0, Math.min(1, Math.round(n) / 100)), i = t ? `vol:${t.name}` : `gvol:${e.key}`, a = t ? t.live.length ? [{
			ids: t.live,
			level: r
		}] : [] : Fo(e, r);
		if (!a.length) return;
		if (!this.hass?.callService) return this._more(a[0].ids[0]);
		let o = a.map((e) => to(e.ids, e.level)), s = {
			...o[0],
			also: o.slice(1).map((e) => e.data),
			done: (e) => o.every((t) => t.done(e))
		};
		clearTimeout(this._pend[i]?.timer), this._pend = {
			...this._pend,
			[i]: {
				entity: a[0].ids[0],
				want: String(r),
				failed: !1,
				timer: this._timer(i, s),
				done: s.done,
				steps: []
			}
		}, this._send(i, s);
	}
	_mstrip(e, t, n, r) {
		if (this._mf.hide && this._rail && e.length) return D`<div class="mfb hid">
        <button class="mshow" @click=${this._unhide}>Show favorites</button>
      </div>`;
		let i = this._cells(e, n), { shown: a, dots: o } = Lo(i.length, n, r);
		return a ? D`<div class="mfb"><div class="mfg" style="--fc:${r}">${i.slice(0, a).map(([e, n]) => this._mfav(e, n, t))}${o ? this._mdots() : k}</div></div>` : k;
	}
	_cells(e, t) {
		let n = e.map((e, t) => [e, t]);
		return t > 1 ? n : n.filter(([e]) => e.cell !== "pad");
	}
	_mraised(e, t, n, r) {
		let i = this._cells(e, n), a = n ? n * r - 1 : 0, o = Math.floor((this._mbox.mu - 12 + 5) / (this._mbox.cell + 5)), s = i.length - a;
		for (; s > 0 && Math.ceil(s / r) + n > o;) s--;
		let c = Math.ceil(s / r) * r - s;
		return D`<div class="mfb all"><div class="mfg" style="--fc:${r}">
      ${i.slice(a, a + s).map(([e, n]) => this._mfav(e, n, t, !0))}${c ? D`<span style="grid-column: span ${c}"></span>` : k}
      ${i.slice(0, a).map(([e, n]) => this._mfav(e, n, t))}${this._mdots()}
    </div></div>`;
	}
	_unhide = () => {
		this._mfSig = "", this._mf = {
			...this._mf,
			hide: !1
		};
	};
	_mdots() {
		return D`<button
      class="mf mdots ${this._mfavs ? "on" : ""}"
      aria-expanded=${String(this._mfavs)}
      aria-label=${this._mfavs ? "Fewer favorites" : "More favorites"}
      @click=${() => {
			this._mfavs = !this._mfavs, this._focusDots = !0;
		}}
    >
      ${$("dots", !0)}
    </button>`;
	}
	_mfav(e, t, n, r = !1) {
		if (e.cell === "search") return D`<button class="mf msearch" aria-label="Search Apple Music" @click=${() => this._msOpen("")}>${$("search", !0)}</button>`;
		if (e.cell === "pad") return D`<span class="mpad" aria-hidden="true"></span>`;
		let i = n?.lead ?? this._cfg.play_room, a = !!n && this._isOn(i, n.on === e.name, e), o = this._pend[`fav:${i}:${e.id ?? e.name}`], s = !!o && !o.failed, c = this.hass?.states[i]?.state === "playing", l = this._took[i], u = a && l?.back && l.sig !== null ? l.back : null, d = u ? u.how === "input" ? "Back to the TV" : u.how === "replay" ? `Back to ${u.fav.name}` : u.how === "restore" ? "Back to what played before" : "Pause" : c ? "Pause" : "Play", f = e.nth ? `${e.name}, the ${[
			"first",
			"second",
			"third"
		][e.nth - 1] ?? e.nth}` : e.name, p = e.id ? this._favGone.find((t) => t.id === e.id) : void 0, m = !!e.id && (this._favFail[e.id] ?? 0) > Date.now();
		return D`<button
      class="mf ${a ? "on" : ""} ${s ? "pend" : ""} ${r ? "new" : ""} ${this._drag?.fav === t ? "lift" : ""} ${p ? "gone" : ""}"
      data-fav=${t}
      aria-label=${p ? `${f}, removed. Keep it` : a ? `${f}, ${c ? "playing" : "paused"}. ${d}` : `Play ${f}`}
      aria-pressed=${String(a)}
      aria-busy=${String(s)}
      @click=${() => p ? this._favKeep(p) : this._favOn(n, e)}
    >
      <span>${o?.failed || m ? "No answer" : e.name}</span>
    </button>`;
	}
	_favGone = [];
	_favFail = {};
	_favStale = !1;
	_favRemovable(e) {
		return !!e.id?.startsWith("FV:") && !e.ma && !e.type && !e.cell && !!this._favWho() && !this._favGone.some((t) => t.id === e.id);
	}
	_favWho() {
		let e = this.hass;
		return !e || !qc(e, "fav_remove") ? null : [this._cfg.play_room, ...this._cfg.entities.players.map((e) => e.entity)].find((t) => !!t && Q(e, this._cfg, t) && !!R(e, t)) ?? null;
	}
	_favRemove(e) {
		let t = e.id;
		if (!t) return;
		let n = { id: t };
		n.timer = window.setTimeout(() => {
			n.out = !0, this.requestUpdate();
			let e = this._favWho();
			((e ? this.hass?.callService?.(qc(this.hass, "fav_remove") ?? "hearth_queue", "fav_remove", {
				entity_id: e,
				item_id: t
			}) : void 0) ?? Promise.reject(/* @__PURE__ */ Error("no speaker"))).then(() => new Promise((e) => setTimeout(e, Rd))).then(() => (this._favStale = !0, this._wantFavs(), new Promise((e) => setTimeout(e, Rd * 2)))).catch(() => {
				this._favFail = {
					...this._favFail,
					[t]: Date.now() + 1e4
				}, setTimeout(() => this.requestUpdate(), 10050);
			}).finally(() => {
				this._favGone = this._favGone.filter((e) => e !== n), this.requestUpdate();
			});
		}, Ld), this._favGone = [...this._favGone, n], this.requestUpdate();
	}
	_favKeep(e) {
		e.out || (clearTimeout(e.timer), this._favGone = this._favGone.filter((t) => t !== e), this.requestUpdate());
	}
	_favOn(e, t) {
		let n = e?.lead ?? this._cfg.play_room, r = !!e && this._isOn(n, e.on === t.name, t);
		this._favTap(n, t, r, !e || e.kind === "idle" ? e ? e.rooms.flatMap((e) => e.ids) : [n] : null);
	}
	_favDrop(e, t) {
		let n = this._mfavList[e], r = this._mlast.find((e) => e.key === t);
		n && r && !n.cell && (this._markNow !== r.key && (this._markPrev = this._markNow, this._mark = r.key), this._mfavs = !1, this._favOn(r, n));
	}
	_recent = null;
	_past = null;
	_msWho = null;
	_msBox = {
		h: 0,
		cell: 52,
		cols: 2,
		lift: 0
	};
	_msFrom = null;
	_msFocus = !1;
	_msT;
	_msSeq = 0;
	_libNew = null;
	_libAll = {};
	_libTop = 0;
	_libRaf = 0;
	_railing = !1;
	_maHere(e) {
		let t = this.hass;
		return !!t?.callWS && !!sl(t) && !!cl(t, e);
	}
	_userData(e, t) {
		let n = this.hass;
		n?.callWS && !this._inflight.has(e) && (this._inflight.add(e), n.callWS({
			type: "frontend/get_user_data",
			key: e
		}).then((e) => e?.value).catch(() => null).then((n) => {
			this._inflight.delete(e), t(n), this.requestUpdate();
		}));
	}
	_recentList() {
		return this._recent === null && this.hass && sl(this.hass) && this._userData(ol, (e) => this._recent = hl(e)), this._recent ?? [];
	}
	_msOpen(e) {
		let t = this.renderRoot.querySelector(".mu"), n = t?.querySelector(".mfb:not(.all)");
		this._msFrom = t && n ? n.getBoundingClientRect().top - t.getBoundingClientRect().top : null, this._mfavs = !1, this._vol = null, this._ms = {
			q: e,
			who: null,
			kind: null,
			rows: null
		}, this._msFocus = !0, this._past === null && this._userData(yl, (e) => this._past = Sl(e)), this._libLatest(), window.visualViewport?.addEventListener("resize", this._msVv), e && this._msAsk();
	}
	_msClose = () => {
		let e = this.renderRoot.querySelector(".msr"), t = this.renderRoot.querySelector(".mu"), n = t?.querySelector(".mfb:not(.all)");
		window.visualViewport?.removeEventListener("resize", this._msVv), clearTimeout(this._msT);
		let r = () => {
			this._ms &&= null;
		};
		if (!e || !t || !n || matchMedia("(prefers-reduced-motion: reduce)").matches) return r();
		let i = n.getBoundingClientRect().top - t.getBoundingClientRect().top;
		e.style.pointerEvents = "none", e.animate([{ top: "0px" }, { top: `${i}px` }], {
			duration: 180,
			easing: "ease-in",
			fill: "forwards"
		}).finished.then(r, r);
	};
	_msVv = () => this._msMeasure();
	_msInput = (e) => {
		let t = e.target.value;
		if (this._ms) {
			if (this._ms = {
				...this._ms,
				q: t
			}, clearTimeout(this._msT), this._ms.who) return this._msAsk();
			this._msT = window.setTimeout(() => this._msAsk(), 250);
		}
	};
	_msKey = (e) => {
		let t = this._ms;
		e.key === "Backspace" && t && !e.target.value && (t.kind ? this._msOff("kind") : t.who && this._msOff("who"));
	};
	_msAsk() {
		let e = this.hass, t = this._ms, n = e ? sl(e) : null;
		if (!e?.callWS || !t || !n) return;
		let r = ++this._msSeq, i = (e) => {
			r === this._msSeq && this._ms && (this._ms = {
				...this._ms,
				...e,
				busy: !1
			});
		}, a = t.who;
		if (a) {
			let r = this._msWho?.uri === a.uri ? this._msWho.rows : null;
			if (r) return i({
				rows: Dl(r, t.kind, t.q),
				failed: !1
			});
			let o = cl(e, this._mlast.find((e) => e.key === this._markNow)?.lead ?? this._cfg.play_room) ?? Object.keys(e.entities ?? {}).find((t) => t.startsWith("media_player.") && e.entities[t].platform === "music_assistant"), s = (t, n) => o ? e.callWS({
				type: "media_player/browse_media",
				entity_id: o,
				media_content_id: t,
				media_content_type: n
			}).then((e) => e?.children ?? [], () => null) : Promise.resolve(null);
			this._ms = {
				...t,
				busy: !0
			}, (a.type === "artist" ? Promise.all([a.uri.startsWith("library://") ? s(a.uri, "artist") : Promise.resolve(null), e.callWS({
				type: "call_service",
				domain: "music_assistant",
				service: "search",
				service_data: {
					config_entry_id: n,
					name: a.name,
					artist: a.name,
					media_type: [
						"album",
						"playlist",
						"track"
					],
					limit: 40
				},
				return_response: !0
			}).then((e) => e?.response)]).then(([e, t]) => Tl(a, e, t)) : s(a.uri, a.type).then((e) => e === null ? Promise.reject(/* @__PURE__ */ Error("browse")) : El(a, e))).then((e) => {
				this._msWho = {
					uri: a.uri,
					rows: e
				};
				let t = this._ms;
				i({
					rows: Dl(e, t?.kind ?? null, t?.q ?? ""),
					failed: !1
				});
			}, () => i({
				rows: [],
				failed: !0
			}));
			return;
		}
		let o = t.q.trim();
		if (t.kind && o.length < 2) return this._libTop = 0, this._libLoad(t.kind), i({
			rows: [],
			failed: !1
		});
		if (o.length < 2) return i({
			rows: null,
			failed: !1
		});
		this._ms = {
			...t,
			busy: !0
		}, e.callWS({
			type: "call_service",
			domain: "music_assistant",
			service: "search",
			service_data: {
				config_entry_id: n,
				name: o,
				limit: t.kind ? 40 : 12,
				...t.kind ? { media_type: [t.kind] } : {}
			},
			return_response: !0
		}).then((e) => ({
			rows: Dl(fl(e?.response), t.kind, ""),
			failed: !1
		})).catch(() => ({
			rows: [],
			failed: !0
		})).then(i);
	}
	_libPage(e, t, n, r) {
		let i = this.hass, a = i ? sl(i) : null;
		return !i?.callWS || !a ? Promise.reject(/* @__PURE__ */ Error("no Music Assistant")) : i.callWS({
			type: "call_service",
			domain: "music_assistant",
			service: "get_library",
			service_data: {
				config_entry_id: a,
				media_type: e,
				limit: n,
				offset: t,
				order_by: r
			},
			return_response: !0
		}).then((e) => Array.isArray(e?.response?.items) ? e.response.items : []);
	}
	_libLatest() {
		this._libNew === null && !this._inflight.has("lib:new") && this.hass && sl(this.hass) && (this._inflight.add("lib:new"), Promise.all(rl.map((e) => this._libPage(e, 0, e === "album" ? 60 : 30, "timestamp_added_desc").then((t) => Al(e, t).slice(0, 30), () => []))).then((e) => {
			this._inflight.delete("lib:new"), this._libNew = Object.fromEntries(rl.map((t, n) => [t, e[n]])), this.requestUpdate();
			for (let e of [
				"artist",
				"album",
				"playlist"
			]) this._libLoad(e);
		}));
	}
	_libLoad(e) {
		let t = this._libAll[e];
		if (t && t !== "failed") return;
		this._libAll = {
			...this._libAll,
			[e]: "busy"
		};
		let n = [], r = (t) => Promise.all([
			0,
			1,
			2,
			3,
			4,
			5
		].map((n) => this._libPage(e, (t + n) * 500, 500, "sort_name"))).then((e) => {
			if (e.forEach((e, r) => n[t + r] = e), e[e.length - 1].length === 500) return r(t + e.length);
		});
		r(0).then(() => {
			let t = Nl(Al(e, n.flat()));
			this._libAll = {
				...this._libAll,
				[e]: {
					items: t,
					at: Pl(t)
				}
			}, this.requestUpdate();
		}, () => {
			this._libAll = {
				...this._libAll,
				[e]: "failed"
			}, this.requestUpdate();
		});
	}
	_kindHead(e, t, n) {
		let r = {
			name: t,
			id: null,
			kind: null,
			cell: "kind",
			ma: {
				type: e,
				by: ""
			}
		};
		return D`<button class="mf mkind" data-fav=${n.push(r) - 1} aria-label=${`Only ${t}`} @click=${() => this._msNarrow(r)}>${t}${$("more", !0)}</button>`;
	}
	_libList(e, t, n) {
		let r = this._libAll[e];
		if (!r || typeof r == "string") return r === "failed" ? D`<div class="msnone">No answer</div>` : k;
		let i = this._msBox.cols, a = this._msBox.cell + 5, o = Math.ceil(r.items.length / i), s = Math.max(0, Math.floor(this._libTop / a) - 6), c = Math.min(o, Math.ceil((this._libTop + this._msBox.h) / a) + 6), l = r.items[Math.min(r.items.length - 1, Math.round(this._libTop / a) * i + i - 1)], u = l ? Ml(l.name) : "", d = r.items.slice(s * i, c * i);
		return $e(e, D`<div class="mlib">
        <div class="mlsc" @scroll=${this._libScroll}>
          <div class="mlsp" style="height:${Math.max(0, o * a - 5)}px">
            <div class="mlwin" style="top:${s * a}px">${Qe(d, (e) => e.id ?? e.name, (e) => this._mres(e, n.push(e) - 1, t))}</div>
          </div>
        </div>
        <div class="mrail" role="group" aria-label="Letters" @pointerdown=${this._railDown} @pointermove=${this._railMove} @pointerup=${this._railUp} @pointercancel=${this._railUp}>
          ${Ol.map((t) => {
			let n = r.items[r.at[t] ?? r.items.length];
			return D`<button class="${n && Ml(n.name) === t ? "" : "no"} ${t === u ? "on" : ""}" tabindex="-1" aria-label=${`${il[e]}: ${t}`} @click=${() => this._libJump(t)}>${t}</button>`;
		})}
        </div>
      </div>`);
	}
	_libScroll = (e) => {
		let t = e.target.scrollTop;
		cancelAnimationFrame(this._libRaf), this._libRaf = requestAnimationFrame(() => {
			t !== this._libTop && (this._libTop = t, this.requestUpdate());
		});
	};
	_libJump(e) {
		let t = this._ms?.kind, n = t ? this._libAll[t] : void 0, r = this.renderRoot.querySelector(".mlsc");
		n && typeof n != "string" && r && (r.scrollTop = Math.floor((n.at[e] ?? 0) / this._msBox.cols) * (this._msBox.cell + 5));
	}
	_railAt(e) {
		let t = e.currentTarget.getBoundingClientRect(), n = Math.max(0, Math.min(Ol.length - 1, Math.floor((e.clientY - t.top) / t.height * Ol.length)));
		this._libJump(Ol[n]);
	}
	_railDown = (e) => {
		e.stopPropagation(), this._railing = !0;
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
		this._railAt(e);
	};
	_railMove = (e) => {
		this._railing && this._railAt(e);
	};
	_railUp = () => {
		this._railing = !1;
	};
	_msNarrow(e) {
		let t = this._ms;
		if (!t) return;
		if (e.cell === "kind" && e.ma) return this._ms = {
			...t,
			kind: e.ma.type
		}, this._msAsk();
		let n = Cl(e);
		n ? (this._ms = {
			...t,
			who: n,
			kind: null,
			q: ""
		}, this._msAsk()) : this.renderRoot.querySelector(".msf")?.animate([
			{ transform: "none" },
			{ transform: "translateX(-5px)" },
			{ transform: "translateX(5px)" },
			{ transform: "none" }
		], { duration: 260 });
	}
	_msOff(e) {
		let t = this._ms;
		t && (this._ms = e === "kind" ? {
			...t,
			kind: null
		} : {
			...t,
			who: null,
			rows: t.q.trim().length < 2 ? null : t.rows
		}, this._msAsk(), this.renderRoot.querySelector(".msq")?.focus({ preventScroll: !0 }));
	}
	_msDrop(e) {
		let t = this._mfavList[e];
		t && this._msNarrow(t);
	}
	_msAgain(e) {
		let t = this._ms;
		t && (this._ms = {
			...t,
			q: e.q,
			who: e.who ?? null,
			kind: e.kind ?? null,
			rows: null
		}, this._msAsk());
	}
	_msPick(e, t) {
		let n = this._ms;
		this._favOn(e, t), this._keep(t), n && (this._past = xl(this._past ?? [], {
			q: n.q,
			...n.who ? { who: n.who } : {},
			...n.kind ? { kind: n.kind } : {}
		}), this.hass?.callWS?.({
			type: "frontend/set_user_data",
			key: yl,
			value: this._past
		}).catch(() => void 0)), this._msClose();
	}
	_keep(e) {
		this._recent = gl(this._recent ?? [], e), this.hass?.callWS?.({
			type: "frontend/set_user_data",
			key: ol,
			value: this._recent.map(ml).filter(Boolean)
		}).catch(() => void 0);
	}
	_msPanel(e) {
		let t = this._ms, n = this._msBox.cols, r = [], i = [...t.who ? [{
			off: "who",
			name: t.who.name
		}] : [], ...t.kind ? [{
			off: "kind",
			name: il[t.kind]
		}] : []], a = k, o = "", s = !1;
		if (!t.who && t.kind && t.q.trim().length < 2) s = !0, a = this._libList(t.kind, e, r);
		else if (!t.who && !t.kind && t.q.trim().length < 2) {
			let t = this._libNew ? rl.map((e) => ({
				kind: e,
				items: this._libNew[e] ?? []
			})).filter((e) => e.items.length) : [], i = this._msBox.h ? Math.max(0, Math.floor((this._msBox.h + 5) / 49)) : 0, o = this._past ?? [], s = Math.min(Math.ceil(o.length / n), t.length ? 3 : i), c = this._msBox.h - s * 49, l = this._msBox.h && c > 0 ? pl(t.map((e) => Math.ceil(e.items.length / n)), c, this._msBox.cell, 20, 5) : t.map(() => 0);
			a = D`${o.slice(0, s * n).map((e) => D`<button class="mpast" @click=${() => this._msAgain(e)}>${$("past", !0)}<span>${bl(e)}</span></button>`)}${t.map((t, i) => l[i] ? D`${this._kindHead(t.kind, il[t.kind], r)}${t.items.slice(0, l[i] * n).map((t) => this._mres(t, r.push(t) - 1, e))}` : k)}`;
		} else {
			let i = t.rows ?? [], s = this._msBox.h ? pl(i.map((e) => Math.ceil(e.items.length / n)), this._msBox.h, this._msBox.cell, 20, 5) : i.map(() => 0), c = !t.kind && !(t.who && t.who.type !== "artist");
			a = i.map((i, a) => {
				if (!s[a]) return k;
				let o = t.who && t.who.type !== "artist" ? t.who.name : il[i.kind];
				return D`${c ? this._kindHead(i.kind, o, r) : D`<div class="mkind">${o}</div>`}${i.items.slice(0, s[a] * n).map((t) => this._mres(t, r.push(t) - 1, e))}`;
			}), o = t.failed ? "No answer" : t.rows && !i.length ? `Nothing for "${[t.who?.name, t.q.trim()].filter(Boolean).join(", ")}"` : "";
		}
		return this._mfavList = r, D`<div class="msr" style="--fc:${n}; bottom:${this._msBox.lift}px">
      <div class="msf">
        ${$("search", !0)}
        ${i.map((e) => D`<span class="mtok"><span>${e.name}</span><button aria-label=${`Take off ${e.name}`} @click=${() => this._msOff(e.off)}>${$("close", !0)}</button></span>`)}
        <input
          class="msq"
          type="text"
          enterkeyhint="search"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          aria-label="Search Apple Music"
          .value=${t.q}
          @input=${this._msInput}
          @keydown=${this._msKey}
        />
      </div>
      <div class="msl ${t.busy || s && this._libAll[t.kind] === "busy" ? "busy" : ""} ${s ? "lib" : ""}">${a}${o ? D`<div class="msnone">${o}</div>` : k}</div>
    </div>`;
	}
	_mres(e, t, n) {
		let r = n?.lead ?? this._cfg.play_room, i = !!n && this._isOn(r, !1, e), a = this._pend[`fav:${r}:${e.id ?? e.name}`], o = e.ma?.by ?? "";
		return D`<button
      class="mf mres ${i ? "on" : ""} ${a && !a.failed ? "pend" : ""}"
      data-fav=${t}
      aria-label=${`Play ${e.name}${o ? `, ${o}` : ""}`}
      @click=${() => this._msPick(n, e)}
    >
      <span class="mrc ${e.ma?.type === "artist" ? "round" : ""}">${$("note", !0)}${this._art(e.thumb)}</span>
      <span class="mrt"><b>${e.name}</b>${o ? D`<i>${o}</i>` : k}</span>
    </button>`;
	}
	_msAfter() {
		let e = this.renderRoot.querySelector(".msr");
		if (e) {
			if (this._msFrom !== null) {
				let t = this._msFrom;
				this._msFrom = null, matchMedia("(prefers-reduced-motion: reduce)").matches || e.animate([{ top: `${t}px` }, { top: "0px" }], {
					duration: 220,
					easing: "cubic-bezier(.2,.7,.2,1)"
				}).finished.then(() => this._msMeasure(), () => void 0);
			}
			if (this._msFocus) {
				this._msFocus = !1;
				let t = e.querySelector(".msq");
				t?.focus({ preventScroll: !0 }), t && t.setSelectionRange(t.value.length, t.value.length);
			}
			this._msMeasure();
		}
	}
	_msMeasure() {
		let e = this.renderRoot.querySelector(".msr"), t = this.renderRoot.querySelector(".mu"), n = e?.querySelector(".msl");
		if (!e || !t || !n) return;
		let r = window.visualViewport, i = r ? r.offsetTop + r.height : window.innerHeight, a = t.getBoundingClientRect().bottom - i, o = a > 0 ? Math.ceil(a) + 6 : 0, s = n.querySelector(".mres")?.offsetHeight || this._msBox.cell, c = Math.max(2, Math.min(5, Math.floor((n.clientWidth + 5) / 235))), l = n.clientHeight - (o - this._msBox.lift), u = this._msBox;
		(Math.abs(u.h - l) > 1 || u.cell !== s || u.cols !== c || u.lift !== o) && (this._msBox = {
			h: l,
			cell: s,
			cols: c,
			lift: o
		}, this.requestUpdate());
	}
	_fitMusic() {
		let e = this.renderRoot.querySelector(".mu");
		if (!e) return this._mfSig = "", this._mfProbe = null, !0;
		let t = this._rail, n = t ? [
			"X",
			"L",
			"W",
			"M",
			"F"
		] : ["W", "F"], r = Number(this._mModelSig.split("|")[1] ?? 0), i = this._mcols(t), a = r ? Math.min(Math.ceil(r / i), t ? 9 : 2) : 0, o = [
			t,
			this._w,
			this.clientHeight
		].join("|"), s = `${o}|${this._mModelSig}`;
		if (s !== this._mfSig) {
			this._mfHold = this._mfSig && o === this._mfSize && this._mfProbe === null ? {
				rows: this._mf.hide ? 0 : this._mf.rows ? Math.min(this._mf.rows, a) : a,
				bar: this._mf.bar,
				bars: !0
			} : null, this._mfSig = s, this._mfSize = o;
			let e = t && !!this._mfHold;
			this._mfProbe = e ? Math.max(0, n.indexOf(this._mf.lv)) : 0;
			let r = {
				lv: n[this._mfProbe],
				rows: this._mfHold?.rows ?? a,
				bar: this._mf.bar,
				hide: e && !!this._mf.hide
			};
			if (this._mf.lv !== r.lv || this._mf.rows !== r.rows || !!this._mf.hide !== r.hide) return this._mf = r, !1;
		}
		let c = e.querySelector(".mlist, .mcols"), l = e.querySelector(".mfb:not(.all)"), u = l?.querySelector(".mf");
		if (u && (this._mbox = {
			mu: e.clientHeight,
			cell: u.offsetHeight
		}), this._mfProbe !== null && c) {
			let r = n[this._mfProbe], i = parseFloat(getComputedStyle(e).rowGap) || 0, o = l && parseFloat(getComputedStyle(l.firstElementChild).rowGap) || 0, s = this._mf.rows, d = (e) => c.offsetHeight + (l && e ? i + l.offsetHeight - (s - e) * ((u?.offsetHeight ?? 0) + o) : 0), f;
			if (t) {
				let t = e.closest(".stage"), n = getComputedStyle(t), r = t.clientHeight - parseFloat(n.paddingTop) - parseFloat(n.paddingBottom);
				f = () => r;
			} else {
				let t = this.renderRoot.querySelector(".tiles"), n = e.closest(".tile"), r = getComputedStyle(t), i = getComputedStyle(n), a = n.querySelector(".mhrow")?.offsetHeight ?? 0, o = t.querySelectorAll(".tile.shut").length, s = t.clientHeight - parseFloat(i.paddingTop) - parseFloat(i.paddingBottom) - a - (parseFloat(i.rowGap) || 0);
				f = (e) => s - o * (e + (parseFloat(r.rowGap) || 0));
			}
			let p = t ? [0] : this._mfHold?.bars ? [this._mfHold.bar] : [56, 44], m = r === "X" || r === "L", h = !!this._mf.hide, g = m && [...c.querySelectorAll(".mct")].some((e) => e.clientWidth < Id), _ = h ? 0 : m ? s : this._mfHold?.rows ?? +!!s;
			for (let e = g ? _ - 1 : s; e >= _; e--) for (let t of m ? p.slice(0, 1) : p) if (d(e) <= f(t)) return this._mfSettle({
				lv: r,
				rows: e,
				bar: t,
				hide: h
			});
			return t && this._mfHold && !h && a ? (this._mfHold = {
				...this._mfHold,
				rows: 0
			}, this._mf = {
				lv: r,
				rows: 0,
				bar: this._mf.bar,
				hide: !0
			}, !1) : this._mfProbe < n.length - 1 ? (this._mfProbe++, this._mf = {
				lv: n[this._mfProbe],
				rows: this._mfHold?.rows ?? a,
				bar: this._mf.bar,
				hide: h
			}, !1) : this._mfHold ? (this._mfHold = this._mfHold.bars ? {
				...this._mfHold,
				bars: !1
			} : null, this._mfProbe = 0, this._mf = {
				lv: n[0],
				rows: this._mfHold?.rows ?? a,
				bar: this._mf.bar,
				hide: !!this._mfHold && h
			}, !1) : this._mfSettle({
				lv: r,
				rows: h ? 0 : +!!a,
				bar: t ? 56 : 44,
				hide: h
			});
		}
		for (let t of e.querySelectorAll(".mtop")) {
			let e = t.querySelector(".mct b");
			t.classList.remove("np"), e && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && t.querySelector(".mprev") && t.classList.add("np");
		}
		return !0;
	}
	_mfSettle(e) {
		return this._mfProbe = null, e.lv === this._mf.lv && e.rows === this._mf.rows && e.bar === this._mf.bar && !!e.hide == !!this._mf.hide ? this._fitMusic() : (this._mf = e, !1);
	}
	get musicFit() {
		return {
			...this._mf,
			settled: this._mfProbe === null
		};
	}
	resetMusic() {
		this._mmem = null, this._mark = null, this._markPrev = null, this._markNow = null, this._vol = null, this._mfavs = !1, this._mfSig = "", this._mfHold = null;
	}
	_roomPend(e) {
		let t = [`room:${e}`, ...this._moves.filter((t) => t.room === e).map((e) => e.key)].map((e) => [e, this._pend[e]]).filter((e) => !!e[1]);
		if (t.some(([, e]) => !e.failed)) return "busy";
		let n = (e) => e.startsWith("every:") || e.startsWith("group:") && this._mlast.some((t) => t.key === e.slice(6) && t.kind !== "idle");
		return t.some(([e]) => !n(e)) ? "failed" : null;
	}
	_flipTake() {
		if (this._flip || this._mfProbe !== null) return;
		let e = this.renderRoot.querySelector(".mu");
		if (!e || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let t = /* @__PURE__ */ new Map();
		e.querySelectorAll("[data-key]").forEach((e) => t.set(e.dataset.key, e.getBoundingClientRect())), this._flipOver?.forEach((e, n) => t.set(n, e)), this._flipOver = null, this._flip = t;
	}
	_flipPlay() {
		let e = this._flip;
		if (!e || this._mfProbe !== null) return;
		this._flip = null;
		let t = this.renderRoot.querySelector(".mu");
		if (!t) return;
		let n = /* @__PURE__ */ new Map();
		t.querySelectorAll("[data-key]").forEach((t) => {
			let r = t.dataset.key, i = e.get(r), a = t.getBoundingClientRect();
			if (!i) return;
			n.set(r, [i.left - a.left, i.top - a.top]);
			let o = t.parentElement?.closest("[data-key]"), s = o ? n.get(o.dataset.key) ?? [0, 0] : [0, 0], c = n.get(r)[0] - s[0], l = n.get(r)[1] - s[1];
			Math.abs(c) < .5 && Math.abs(l) < .5 || t.animate([{ transform: `translate(${c}px, ${l}px)` }, { transform: "none" }], {
				duration: 260,
				easing: "cubic-bezier(.2,.7,.2,1)"
			});
		});
	}
}, Bd = class extends zd {
	_frame() {
		return this.renderRoot.querySelector(this._rail ? ".stage" : ".hearth");
	}
	_pdown = (e) => {
		if (e.button !== 0 || this._menu || this._g) return;
		let t = e.target, n = t.closest(".mf[data-fav]");
		if (n) {
			this._g = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				room: null,
				card: "",
				fav: Number(n.dataset.fav),
				drag: !1,
				target: null,
				onown: !1,
				inside: !0,
				w: 0,
				h: 0
			}, this._follow(!0);
			try {
				n.setPointerCapture(e.pointerId);
			} catch {}
			clearTimeout(this._holdT), this._holdT = window.setTimeout(() => {
				this._holdT = void 0;
				let e = this._g, t = e?.fav === void 0 ? void 0 : this._mfavList[e.fav];
				e && !e.drag && t && !t.cell && (this._menuFrom = {
					x: e.x,
					y: e.y
				}, this._favMenu(t, e.x, e.y, !1));
			}, this._cfg.hold * 1e3);
			return;
		}
		if (t.closest("input, .mpp, .mib, .mf, .mmute")) return;
		let r = t.closest(".mcard");
		if (!r) return;
		let i = t.closest(".mchip"), a = i?.dataset.room ?? null;
		this._g = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			room: a,
			card: r.dataset.card,
			drag: !1,
			target: null,
			onown: !1,
			inside: !0,
			w: 0,
			h: 0
		}, this._follow(!0);
		let o = i ?? r.querySelector(".chit");
		try {
			o?.setPointerCapture(e.pointerId);
		} catch {}
		clearTimeout(this._holdT), this._holdT = window.setTimeout(() => {
			this._holdT = void 0;
			let e = this._g;
			e && !e.drag && (this._menuFrom = {
				x: e.x,
				y: e.y
			}, this._openMenu(e.room, e.card, e.x, e.y));
		}, this._cfg.hold * 1e3);
	};
	_pmove = (e) => {
		let t = this._g;
		if (!t || e.pointerId !== t.id) return;
		let n = Math.hypot(e.clientX - t.x, e.clientY - t.y);
		if (this._menuFrom) n > 14 && this._hilite(e.clientX, e.clientY);
		else {
			if (!t.drag && n > 8) {
				if (clearTimeout(this._holdT), this._holdT = void 0, t.group = !t.room && t.fav === void 0, t.group && !this._groupMovable(t.card) || t.room && (this._roomPend(t.room) === "busy" || !this._movable(t.room))) {
					t.room && !this._movable(t.room) && (this._suppress = Date.now() + 6e4), this._g = null, this._follow(!1);
					return;
				}
				let e = this._dragged(t)?.getBoundingClientRect();
				t.w = e?.width ?? 80, t.h = t.group ? Math.min(e?.height ?? 36, 36) : e?.height ?? 36, t.drag = !0, this._drag = t.room ? {
					room: t.room,
					target: null
				} : t.group ? {
					room: "",
					target: null,
					group: t.card,
					label: this._groupGoes(t.card).map((e) => e.name).join(", ")
				} : {
					room: "",
					target: null,
					fav: t.fav,
					label: this._mfavList[t.fav]?.name ?? ""
				};
			}
			t.drag && this._dragTo(e.clientX, e.clientY);
		}
	};
	_dragTo(e, t) {
		let n = this._g;
		n.px = e, n.py = t, this._placeGhost();
		let r = this.renderRoot.elementFromPoint?.(e, t) ?? null, i = (r?.closest(".mcard"))?.dataset.card ?? null, a = !!i && (n.fav !== void 0 || i !== n.card && (n.group ? this._takesAll(i, n.card) : !!n.room && this._takes(i, n.room)));
		n.target = a ? i : null, n.onown = !!i && !a;
		let o = this._frame()?.getBoundingClientRect();
		n.inside = !!o && e >= o.left && e <= o.right && t >= o.top && t <= o.bottom, this._drag && this._drag.target !== n.target && (this._drag = {
			...this._drag,
			target: n.target
		}), n.field = !!this._ms && n.fav !== void 0 && !!r?.closest(".msf"), this.renderRoot.querySelector(".msf")?.classList.toggle("over", n.field);
	}
	_placeGhost() {
		let e = this._g, t = this.renderRoot.querySelector(".mghost"), n = this.renderRoot.querySelector(".hearth");
		if (!e || !t || !n || e.px === void 0) return;
		let r = n.getBoundingClientRect();
		if (!t.style.width) {
			let n = this._dragged(e), i = n ? getComputedStyle(n) : null;
			t.style.height = `${e.h}px`, e.group ? (t.style.width = "max-content", t.style.maxWidth = `${Math.round(r.width * .8)}px`, e.w = t.offsetWidth) : t.style.width = `${e.w}px`, i && (t.style.setProperty("--gi", i.getPropertyValue("--ink")), t.style.setProperty("--gb", i.getPropertyValue("--bg")));
		}
		t.style.left = `${e.px - r.left - e.w / 2}px`, t.style.top = `${e.py - r.top - e.h - 16}px`;
	}
	_pup = (e) => {
		clearTimeout(this._holdT), this._holdT = void 0;
		let t = this._g;
		if (t && e.pointerId === t.id) {
			if (this._g = null, this._follow(!1), t.drag) {
				let e = this.renderRoot.querySelector(".mghost")?.getBoundingClientRect();
				this._drag = null, this._suppress = Date.now() + 250, t.inside && !t.onown && t.room ? this._drop(t.room, t.target, e) : t.inside && t.group && t.target ? this._dropGroup(t.card, t.target, e) : t.fav !== void 0 && t.target ? this._favDrop(t.fav, t.target) : t.fav !== void 0 && t.field && this._msDrop(t.fav), this.renderRoot.querySelector(".msf")?.classList.remove("over");
			} else if (this._menuFrom) {
				let t = this._menuFrom;
				this._menuFrom = null, this._suppress = Date.now() + 250;
				let n = Math.hypot(e.clientX - t.x, e.clientY - t.y) > 14, r = n ? this._hilite(e.clientX, e.clientY) : null;
				r ? this._pickMenu(Number(r.dataset.i)) : n && this._closeMenu();
			}
		}
	};
	_movable(e) {
		let t = this._mlast.flatMap((e) => e.rooms).find((t) => t.name === e);
		return !!t && !!this.hass && t.ids.every((e) => La(this.hass, this._cfg, e));
	}
	_takes(e, t) {
		let n = this._mlast.find((t) => t.key === e), r = this._mlast.flatMap((e) => e.rooms).find((e) => e.name === t);
		return !n || !r || !this.hass ? !1 : (r.live.length ? r.live : r.ids).every((e) => Ra(this.hass, this._cfg, n.lead, e));
	}
	_groupGoes(e) {
		return this._mlast.find((t) => t.key === e)?.rooms.filter((e) => e.live.length || e.offline) ?? [];
	}
	_groupMovable(e) {
		let t = this._groupGoes(e).filter((e) => !e.offline);
		return t.length > 0 && t.every((e) => this._movable(e.name) && this._roomPend(e.name) !== "busy");
	}
	_takesAll(e, t) {
		let n = this._groupGoes(t).filter((e) => !e.offline);
		return n.length > 0 && n.every((t) => this._takes(e, t.name));
	}
	_dragged(e) {
		if (e.group) {
			let t = this.renderRoot.querySelector(`.mcard[data-card="${e.card}"]`);
			return t?.querySelector(".mchip") ?? t;
		}
		return e.room === null ? this.renderRoot.querySelector(`.mf[data-fav="${e.fav}"]`) : this.renderRoot.querySelector(`.mchip[data-room="${e.room}"]`);
	}
	_pcancel = (e) => {
		e && this._g && e.pointerId !== this._g.id || (this._follow(!1), clearTimeout(this._holdT), this._holdT = void 0, this._g?.drag && (this._drag = null), this._g = null, this._menuFrom && (this._menuFrom = null, this._suppress = Date.now() + 250));
	};
	_follow(e) {
		if (e === this._following) return;
		this._following = e;
		let t = [
			["pointermove", this._pmove],
			["pointerup", this._pup],
			["pointercancel", this._pcancel]
		];
		for (let [n, r] of t) e ? window.addEventListener(n, r, !0) : window.removeEventListener(n, r, !0);
	}
	_letGo() {
		this._g && (this._pcancel(), this._suppress = Date.now() + 6e4);
	}
	_tslide = (e) => {
		this._menuFrom && e.cancelable && e.preventDefault();
	};
	_ctx = (e) => {
		let t = e.target, n = t.closest(".mf[data-fav]");
		if (n) {
			e.preventDefault(), clearTimeout(this._holdT), this._holdT = void 0;
			let t = this._mfavList[Number(n.dataset.fav)];
			if (t && !this._menu && !this._g?.drag) {
				let r = n.getBoundingClientRect();
				this._favMenu(t, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, !e.clientX && !e.clientY);
			}
			return;
		}
		if (t.closest(".mf, input")) return e.preventDefault();
		let r = t.closest(".mcard");
		if (!r || (e.preventDefault(), clearTimeout(this._holdT), this._holdT = void 0, this._menu || this._g?.drag)) return;
		let i = t.closest(".mchip"), { clientX: a, clientY: o } = e;
		if (!a && !o) {
			let e = (i ?? r).getBoundingClientRect();
			a = e.left + e.width / 2, o = e.top + e.height / 2;
		}
		this._g && (this._menuFrom = {
			x: this._g.x,
			y: this._g.y
		}), this._openMenu(i?.dataset.room ?? null, r.dataset.card, a, o, !this._g);
	};
	_openMenu(e, t, n, r, i = !1) {
		let a = this._mlast.find((e) => e.key === t);
		if (!a) return;
		let o = e ? a.rooms.find((t) => t.name === e) : void 0, s = [];
		o && a.rooms.length > 1 && s.push({
			label: "Only here",
			act: () => this._onlyHere(a, o)
		}), !o && a.kind === "music" && this._everyRooms(a).length && s.push({
			label: "Play in every room",
			act: () => this._everyRoom(a)
		});
		let c = o ?? (a.rooms.length === 1 ? a.rooms[0] : null);
		(c ? c.live : a.ids).length && s.push({
			label: (c ? c.muted : a.muted) ? "Unmute" : "Mute",
			act: () => this._mute(a, c)
		});
		let l = o ? o.live[0] ?? o.ids[0] : a.lead;
		s.push({
			label: "Open in Home Assistant",
			act: () => this._more(l)
		});
		let u = this.renderRoot.querySelector(".hearth").getBoundingClientRect();
		this._menu = {
			id: ++this._menuSeq,
			x: n - u.left,
			y: r - u.top,
			items: s
		}, this._focusMenu = i;
	}
	_mmenu(e) {
		return D`<div class="mmenu" role="menu" data-id=${e.id} aria-label=${e.head ?? k}>
      ${e.head ? D`<div class="mhead" aria-hidden="true">${e.head}</div>` : k}
      ${e.items.map((e, t) => D`<button role=${e.on === void 0 ? "menuitem" : "menuitemradio"} aria-checked=${e.on === void 0 ? k : String(e.on)} class="${e.on ? "on" : ""} ${e.sep ? "sep" : ""}" data-i=${t} @click=${() => this._pickMenu(t)}
            >${e.sub ? D`<span>${e.label}</span><small>${e.sub}</small>` : e.label}</button
          >`)}
    </div>`;
	}
	_groupMenu(e, t, n, r, i) {
		let a = this.hass;
		if (!a || this._menu) return;
		let o = Oo(a, this._cfg, this._now, this._asked);
		if (!o.length) return;
		let s = this._target()?.key ?? o.find((e) => e.rooms.some((e) => e.ids.includes(this._cfg.play_room)))?.key, c = this.renderRoot.querySelector(".hearth").getBoundingClientRect();
		this._menu = {
			id: ++this._menuSeq,
			x: e - c.left,
			y: t - c.top,
			...r ? { head: r } : {},
			items: o.map((e) => ({
				label: e.rooms.map((e) => e.name).join(", "),
				sub: wo(a, this._cfg, e),
				on: e.key === s,
				act: () => i(e)
			}))
		}, this._focusMenu = n;
	}
	_favMenu(e, t, n, r) {
		this._groupMenu(t, n, r, `Play ${e.name} in`, (t) => {
			this._markNow !== t.key && (this._markPrev = this._markNow, this._mark = t.key), this._favOn(t, e);
		});
		let i = this._menu;
		i && i.head && this._favRemovable(e) && (this._menu = {
			...i,
			items: [...i.items, {
				label: "Remove",
				sep: !0,
				act: () => this._favRemove(e)
			}]
		});
	}
	_placeMenu() {
		let e = this._menu, t = this.renderRoot.querySelector(".mmenu"), n = this.renderRoot.querySelector(".hearth");
		if (!e || !t || !n || t.dataset.placed === String(e.id)) return;
		let r = t.offsetWidth, i = t.offsetHeight;
		t.style.left = `${Math.max(6, Math.min(e.x - r / 2, n.clientWidth - r - 6))}px`, t.style.top = `${Math.max(6, Math.min(e.y - i / 2, n.clientHeight - i - 6))}px`, t.dataset.placed = String(e.id), this._focusMenu && t.querySelector("button")?.focus({ preventScroll: !0 }), this._focusMenu = !1;
	}
	_hilite(e, t) {
		let n = this.renderRoot.querySelector(".mmenu");
		if (!n) return null;
		let r = (this.renderRoot.elementFromPoint?.(e, t) ?? null)?.closest(".mmenu button") ?? null;
		return n.querySelectorAll("button").forEach((e) => e.classList.toggle("hot", e === r)), r;
	}
	_pickMenu(e) {
		let t = this._menu?.items[e];
		this._closeMenu(), t?.act();
	}
	_closeMenu() {
		this._menu = null, this._menuFrom = null;
	}
	_fresh = () => {
		this._suppress = 0;
	};
	_gate = (e) => {
		let t = e.target;
		Date.now() < this._suppress ? (e.stopPropagation(), e.preventDefault()) : this._mclick(e) || this._menu && !t.closest?.(".mmenu") && (e.stopPropagation(), e.preventDefault(), this._closeMenu());
	};
	_listen(e, t) {
		if (e !== this._outside && (this._outside = e, e ? window.addEventListener("pointerdown", this._away, !0) : window.removeEventListener("pointerdown", this._away, !0)), t !== this._pinchOn) {
			this._pinchOn = t;
			let e = this.renderRoot;
			t ? (e.addEventListener("touchstart", this._tstart, { passive: !0 }), e.addEventListener("touchmove", this._tmove, { passive: !1 }), e.addEventListener("touchend", this._tend), e.addEventListener("touchcancel", this._tend)) : (e.removeEventListener("touchstart", this._tstart), e.removeEventListener("touchmove", this._tmove), e.removeEventListener("touchend", this._tend), e.removeEventListener("touchcancel", this._tend), this._p0 = 0);
		}
	}
	_away = (e) => {
		e.composedPath().includes(this) || this._closeMenu();
	};
	_dist(e) {
		let t = e.touches[0], n = e.touches[1];
		return Math.hypot(t.clientX - n.clientX, t.clientY - n.clientY);
	}
	_tstart = (e) => {
		e.touches.length === 2 && this._open && (this._p0 = this._dist(e), this._pclose = !1, clearTimeout(this._holdT), this._holdT = void 0, this._g?.drag && (this._drag = null), this._g = null, this._follow(!1));
	};
	_tmove = (e) => {
		this._p0 && e.touches.length === 2 && (e.cancelable && e.preventDefault(), this._pclose = this._dist(e) / this._p0 < .8, this.renderRoot.querySelector(".tile.open")?.classList.toggle("pinching", this._pclose));
	};
	_tend = (e) => {
		!this._p0 || e.touches.length > 1 || (this._p0 = 0, this._suppress = Date.now() + 250, this.renderRoot.querySelector(".tile.open")?.classList.remove("pinching"), this._pclose && this._close());
	};
	_drop(e, t, n) {
		let r = this._mlast.find((t) => t.rooms.some((t) => t.name === e)), i = r?.rooms.find((t) => t.name === e);
		if (!r || !i) return;
		let a = `room:${e}`;
		if (!this._pend[a] || this._pend[a].failed) {
			if (t !== null) {
				let o = this._mlast.find((e) => e.key === t);
				if (!o || o === r || !this._takes(o.key, e)) return;
				if (i.offline) {
					this._asked.includes(e) || (this._asked = [...this._asked, e]);
					return;
				}
				if (!i.live.length) return;
				this._move(a, [e], o.rooms[0].name, o.key, Qa(o.lead, i.live), o.lead, n);
			} else r.rooms.length === 1 ? r.kind === "music" && r.playing && this._run(a, r.lead, "paused", [eo(r.lead, !1)]) : i.live.length && this._move(a, [e], null, null, $a(i.live), i.live[0], n);
		}
	}
	_dropGroup(e, t, n) {
		let r = this._mlast.find((t) => t.key === e), i = this._mlast.find((e) => e.key === t);
		if (!r || !i || i === r || !this._takesAll(t, e)) return;
		let a = this._groupGoes(e), o = a.filter((e) => e.offline).map((e) => e.name);
		o.length && (this._asked = [...this._asked, ...o.filter((e) => !this._asked.includes(e))]);
		let s = a.filter((e) => !e.offline), c = s.flatMap((e) => e.live);
		if (!c.length) return;
		let l = c.filter((e) => e === r.lead);
		this._move(`group:${e}`, s.map((e) => e.name), i.rooms[0].name, i.key, Qa(i.lead, [...c.filter((e) => e !== r.lead), ...l]), i.lead, n);
	}
	_move(e, t, n, r, i, a, o) {
		if (!this.hass?.callService) return this._more(a);
		let s = this._mmem ?? void 0;
		this._moves = [...this._moves.filter((n) => n.key !== e && !t.includes(n.room)), ...t.map((t) => ({
			key: e,
			room: t,
			to: n,
			...s ? { was: s } : {}
		}))], o && (this._flipOver = new Map(t.map((e) => [`r:${e}`, o]))), this._vol && t.includes(this._vol) && (this._vol = null), this._mKeep = r, this._run(e, a, "", [i]);
	}
	_onlyHere(e, t) {
		for (let n of e.rooms) n === t || !n.live.length || this._pend[`room:${n.name}`] && !this._pend[`room:${n.name}`].failed || this._move(`room:${n.name}`, [n.name], null, null, $a(n.live), n.live[0]);
	}
	_everyRooms(e) {
		return this._mlast.filter((t) => t.key !== e.key && t.kind !== "tv").flatMap((t) => t.rooms.filter((t) => !t.offline && t.live.length && t.live.every((t) => !!this.hass && Ra(this.hass, this._cfg, e.lead, t))));
	}
	_everyRoom(e) {
		let t = this._everyRooms(e);
		t.length && this._move(`every:${e.key}`, t.map((e) => e.name), e.rooms[0].name, e.key, Qa(e.lead, t.flatMap((e) => e.live)), e.lead);
	}
}, Vd = "hearth-device", Hd = "hearth-music", Ud = () => matchMedia("(prefers-reduced-motion: reduce)").matches, Wd = 350, Gd = 28, Kd = 580, qd = 240, Jd = class extends Bd {
	_bd = new hc(this, () => ({
		hass: this.hass,
		folder: this._cfg.backgrounds,
		minutes: this._cfg.bg_minutes
	}));
	constructor() {
		super(), this._cfg = wr({}), this._w = 0, this._now = /* @__PURE__ */ new Date(), this._forecast = [], this._open = null, this._sel = null, this._row = null, this._eday = null, this._hist = {}, this._log = {}, this._pend = {}, this._asked = [], this._vol = null, this._mark = null, this._mfavs = !1, this._mq = null, this._mf = {
			lv: "W",
			rows: 2,
			bar: 56
		}, this._drag = null, this._menu = null, this._rng = null, this._wday = null;
		try {
			this._mhid = localStorage.getItem(Hd) === "hidden";
		} catch {
			this._mhid = !1;
		}
	}
	_mhid;
	_hLast = null;
	_sk = "";
	_slide = null;
	static getStubConfig(e, t, n) {
		return {
			type: "custom:hearth-card",
			discover: !0
		};
	}
	static async getConfigElement() {
		return document.createElement("hearth-card-editor");
	}
	static getConfigForm() {
		return Ai();
	}
	setConfig(e) {
		this._config = e, this._foundFrom = [], this._discover(), this._device(!0), this._resolve(), this._cfg.height ? this.style.setProperty("--hearth-h", this._cfg.height) : this.style.removeProperty("--hearth-h");
	}
	_device(e) {
		let t = null;
		try {
			t = localStorage.getItem(Vd);
		} catch {}
		let n = wr(this._config, void 0, this._found).entities.players, r = Dr(location.search, t, n);
		if (e) try {
			r.keep === null ? localStorage.removeItem(Vd) : r.keep !== void 0 && localStorage.setItem(Vd, r.keep);
		} catch {}
		this._yaml = {
			...this._config,
			...r.over
		};
	}
	_config = {};
	_found = null;
	_foundFrom = [];
	_foundKey = "";
	_eprefs = null;
	_eAsked = !1;
	_discover() {
		let e = this.hass, t = Cr(this._config);
		if (!t.length || !e) {
			let e = this._found !== null;
			return this._found = null, this._foundKey = "", e;
		}
		t.includes("energy") && !this._eAsked && e.callWS && (this._eAsked = !0, this._askEnergy(e));
		let n = [
			e.entities,
			e.devices,
			e.areas,
			e.floors,
			Object.keys(e.states).length,
			this._eprefs
		];
		if (n.length === this._foundFrom.length && n.every((e, t) => e === this._foundFrom[t])) return !1;
		this._foundFrom = n;
		let r = vn(e, this._eprefs), i = JSON.stringify(r);
		return i !== this._foundKey && (this._found = r, this._foundKey = i, !0);
	}
	async _askEnergy(e) {
		let t = await e.callWS({ type: "energy/get_prefs" }).catch(() => null), n = t ? await e.callWS({ type: "energy/info" }).catch(() => null) : null;
		this._eprefs = {
			prefs: t ?? null,
			info: n ?? null
		}, this._discover() && (this._device(!1), this._resolve());
	}
	_yaml = {};
	_named = {
		ids: [],
		sig: ""
	};
	_resolve() {
		let e = [], t = this.hass?.states;
		this._cfg = wr(this._yaml, (n) => (e.push(n), sr(t, n)), this._found), this._named = {
			ids: e,
			sig: e.map((e) => sr(t, e) ?? "").join("\n")
		};
	}
	getCardSize() {
		return 12;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: 12
		};
	}
	set now(e) {
		this._now = e, this._frozen = !0, this._forecast = Qo(this._raw, e, this._fcType), this._tick && clearInterval(this._tick), this._tick = void 0;
	}
	show(e, t = null, n = null) {
		this._open = e, this._sel = t, this._row = n;
	}
	connectedCallback() {
		super.connectedCallback(), this._ro = new ResizeObserver((e) => {
			let t = Math.round(e[0]?.contentRect.width ?? 0), n = Math.round(e[0]?.contentRect.height ?? 0);
			n !== this._h && (this._h = n), t === this._w ? (this._fitOpen(), this._pmFit(), this._fitMusic()) : this._w = t;
		}), this._ro.observe(this), document.fonts?.ready.then(() => this._refit()), document.fonts?.addEventListener?.("loadingdone", this._refit), this.addEventListener("keydown", this._key), this.addEventListener("touchstart", this._holdStart, { passive: !0 }), this.addEventListener("touchmove", this._holdMove, { passive: !1 });
		for (let e of [
			0,
			400,
			1500
		]) window.setTimeout(() => {
			this.isConnected && Dc() && jc(this, !0), this._measureTop();
		}, e);
		!this._tick && !this._frozen && (this._tick = window.setInterval(() => this._now = /* @__PURE__ */ new Date(), 15e3));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._ro?.disconnect(), this._pmRO?.disconnect(), this._pmSeen.clear(), jc(this, !1), document.fonts?.removeEventListener?.("loadingdone", this._refit), this.removeEventListener("keydown", this._key), this.removeEventListener("touchstart", this._holdStart), this.removeEventListener("touchmove", this._holdMove), this._listen(!1, !1), this._follow(!1), this._tick && clearInterval(this._tick), this._tick = void 0, this._unsubscribe();
	}
	_hold = null;
	_holdStart = (e) => {
		let t = e.touches[0], n = e.touches.length === 1 && e.composedPath().some((e) => e instanceof Element && e.localName === "hearth-chart");
		this._hold = n && t ? {
			x: t.clientX,
			y: t.clientY,
			t: e.timeStamp,
			free: !1
		} : null;
	};
	_holdMove = (e) => {
		let t = this._hold, n = e.touches[0];
		t && n && !t.free && (e.timeStamp - t.t >= Wd ? e.cancelable && e.preventDefault() : Math.hypot(n.clientX - t.x, n.clientY - t.y) > 8 && (t.free = !0));
	};
	willUpdate(e) {
		if (e.has("_sel") && !e.has("_open") && this._open === "energy" && this._eBefore(), e.has("hass") && this._discover() && (this._device(!1), this._resolve()), e.has("hass") && this._named.ids.length && this._named.ids.map((e) => sr(this.hass?.states, e) ?? "").join("\n") !== this._named.sig && this._resolve(), this._open && !this._cfg.show[this._open] && this._close(), this._open === "music" && this._flipTake(), !e.has("hass") || !this.hass) return;
		let t = this.hass.states;
		for (let e of Er(this._cfg)) En(this.hass, e.id) && nt(`${e.key}: ${e.id} is not in Home Assistant (renamed or removed?): drawn as no data`);
		let n = null, r = [];
		for (let [e, i] of Object.entries(this._pend)) {
			if (i.failed) continue;
			let a = t[i.entity];
			if (i.done ? i.done(t) : a?.state === i.want) {
				clearTimeout(i.timer), n ??= { ...this._pend };
				let a = [...i.steps ?? []];
				for (; a.length && a[0].done(t);) a.shift();
				let [o, ...s] = a;
				o ? (n[e] = {
					...i,
					done: o.done,
					steps: s,
					timer: this._timer(e, o)
				}, r.push([e, o])) : delete n[e];
			} else a?.state === "jammed" && (clearTimeout(i.timer), n ??= { ...this._pend }, n[e] = this._failed(e, i));
		}
		n && (this._pend = n);
		for (let [e, t] of r) this._send(e, t);
		this._keepTook(t);
		let i = this._asked.filter((e) => qa(this.hass, this._cfg, e));
		i.length !== this._asked.length && (this._asked = i);
	}
	updated(e) {
		super.updated(e), this._measureTop(), (this._rail || this._open === "climate") && this._subscribe(), this._fitHeads(), this._fitOpen(), this._eAfter(), this._fitAir(), this._pmFit(), this._fitMusic() && this._flipPlay(), this._qPlace(), this._wantQueues(), this._wantSleep(), this._msAfter(), this._open && this._wantStats(), (this._open === "music" || this._rail && !this._open) && this._wantFavs(), this._favApply(), this._focusHead && (this._focusHead = !1, this.renderRoot.querySelector(".ohit, .spot, .fig, .mhead, .chit")?.focus({ preventScroll: !0 })), this._focusDots && (this._focusDots = !1, this.renderRoot.querySelector(this._mfavs ? ".mfb.all .mdots" : ".mfb:not(.all) .mdots")?.focus({ preventScroll: !0 })), this._focusBack && (this._focusBack = !1, this.renderRoot.querySelector(".back")?.focus({ preventScroll: !0 })), this._placeMenu(), this._placeGhost(), this._fitRows();
		let t = this.renderRoot.querySelector(".tz");
		t && (t.classList.remove("tight"), t.scrollHeight > t.clientHeight + 1 && t.classList.add("tight")), this._bd.want(!!this.hass && this._rail && !this._open && this._cfg.bg && !!this._cfg.backgrounds && Object.values(this._cfg.show).some(Boolean)), this._slideRun(), this._listen(!!this._menu, !!this._open && !this._rail);
	}
	_fitHeads() {
		for (let e of this.renderRoot.querySelectorAll(".head")) {
			let t = `${e.textContent ?? ""}|${e.clientWidth}`;
			if (e.dataset.fit !== t) {
				e.classList.remove("f1", "f2", "wrap");
				for (let t of [
					"f1",
					"f2",
					"wrap"
				]) {
					if (e.scrollWidth <= e.clientWidth + 1) break;
					e.classList.remove("f1", "f2"), e.classList.add(t);
				}
				e.dataset.fit = t;
			}
		}
		for (let e of this.renderRoot.querySelectorAll(".fig:is(.cost, .pk) .big:not(.none)")) {
			let t = e.closest(".fig"), n = [
				e.textContent,
				t?.clientWidth,
				t?.querySelector(".wk")?.offsetWidth,
				e.closest(".eview")?.className
			].join("|");
			if (e.dataset.fit !== n) {
				e.classList.remove("f1", "f2");
				for (let t of ["f1", "f2"]) {
					if (e.scrollWidth <= e.clientWidth + 1) break;
					e.classList.remove("f1"), e.classList.add(t);
				}
				e.dataset.fit = n;
			}
		}
	}
	_refit = () => {
		for (let e of this.renderRoot.querySelectorAll(".head, .tiles, .fig:is(.cost, .pk) .big")) delete e.dataset.fit;
		this._mfSig = "", this._fitHeads(), this._fitOpen(), this._airNeed = null, this._fitAir(), this._pmFit(), this._fitMusic();
	};
	_fitOpen() {
		let e = this.renderRoot.querySelector(".tiles");
		if (!e) return;
		let t = e.querySelector(".tile.open");
		if (t?.classList.contains("t-music")) {
			let t = `music:${this._mf.bar}`;
			if (e.dataset.fit === t) return;
			e.dataset.fit = t, e.classList.remove(...ad, "kc"), this._mf.bar === 44 && e.classList.add("k2"), this._fitHeads();
			return;
		}
		let n = t ? [
			this._open,
			this._sel,
			this._row,
			this._vol,
			this._w,
			this.clientHeight,
			t.textContent
		].join("|") : "";
		if (e.dataset.fit === n || (e.dataset.fit = n, e.classList.remove(...ad, "kc"), this._fitHeads(), !t)) return;
		let r = e.querySelectorAll(".tile.shut").length, i = () => {
			let t = getComputedStyle(e);
			return e.clientHeight - r * (parseFloat(t.getPropertyValue("--bar")) + parseFloat(t.rowGap));
		}, a = ad;
		if (this._sel) {
			e.classList.add("k1", "k2", "k3"), i() < Kd && e.classList.add("k4"), this._fitHeads();
			let n = t.querySelector(":scope > .det");
			if (n && t.querySelector(".figs.row2")) {
				n.style.display = "none";
				let r = i() - fd(t);
				n.style.display = "", r < qd && e.classList.add("kc");
			}
			a = [
				"kp",
				"kr",
				"kz",
				"kf",
				"k4",
				"kq"
			].filter((t) => !e.classList.contains(t));
		}
		for (let n of a) {
			if (fd(t) <= i()) return;
			e.classList.add(n), this._fitHeads();
		}
	}
	_toggle(e, t = null) {
		this._open === e ? this._close() : (this._vol = null, this._mfavs = !1, this._mq = null, this._open = e, this._sel = t, this._row = null, this._eday = null, this._focusHead = !0);
	}
	_upTap = (e) => {
		if (this._open === "music" && e.target === e.currentTarget) return this._muTap(e);
		this._open !== "music" && this._open && (e.target.closest("button, input, label, a, select, hearth-chart") || (this._row === null ? this._sel ? this._back() : this._close() : this._row = null));
	};
	_clickIn = {
		handleEvent: (e) => {
			this._gate(e), e.defaultPrevented || this._groundTap(e);
		},
		capture: !0
	};
	_groundTap = (e) => {
		let t = e.target;
		(t.classList?.contains("hearth") || t.classList?.contains("tiles")) && (this._open ? this._close() : this._wday = null);
	};
	_views() {
		let e = Eo(this.hass, this._cfg, this._now, this._asked), t = this._open === "music" || this._tileGroups().length > 1 ? null : this._target();
		return t ? e.map((e) => e.key === "music" ? Co(this.hass, this._cfg, this._now, this._asked, t) : e) : e;
	}
	_tileGroups() {
		if (!this.hass) return [];
		let e = Oo(this.hass, this._cfg, this._now, this._asked).filter((e) => e.kind === "music"), t = this._mmem, n = (e) => t ? Math.min(...e.rooms.map((e) => t.rank[e.name] ?? Infinity)) : 0;
		return e.map((e, t) => ({
			c: e,
			i: t
		})).sort((e, t) => n(e.c) - n(t.c) || e.i - t.i).map((e) => e.c);
	}
	_pickGroup(e, t, n) {
		if (!e.target.closest(".mpp")) {
			if (e instanceof KeyboardEvent) {
				if (e.key !== "Enter" && e.key !== " ") return;
				e.preventDefault();
			}
			this._markNow !== t && (this._markPrev = this._markNow), this._mark = t, n?.();
		}
	}
	_musicRows(e, t, n, r) {
		let i = this.hass, a = this._target()?.key, o = (e) => e.rooms.map((e) => e.name).join(", ");
		return D`<button class="hit" aria-label=${[e.name, ...t.map((e) => `${wo(i, this._cfg, e)} in ${o(e)}`)].join(". ")} aria-expanded=${String(n)} @click=${r}></button>
      <div class="top"><span class="name">${e.name}</span><span class="tmore" aria-hidden="true"></span></div>
      <div class="tm ${t.length > 2 ? "n3" : "n2"}">
        ${t.map((e) => D`<div
              class="tmr ${e.key === a ? "on" : ""} ${e.playing ? "" : "paused"}"
              role="button"
              tabindex="0"
              aria-label=${`${wo(i, this._cfg, e)} in ${o(e)}. Open`}
              @click=${(t) => this._pickGroup(t, e.key, r)}
              @keydown=${(t) => this._pickGroup(t, e.key, r)}
            >
              <span class="zc">${this._art(e.cover)}</span><span class="zw"><b>${wo(i, this._cfg, e, !0)}</b><small>${o(e)}</small></span>${e.pp === !1 ? k : this._mpp(e)}
            </div>`)}
      </div>`;
	}
	_fitRows() {
		let e = this.renderRoot.querySelector(".tm");
		if (!e) return;
		let t = [...e.querySelectorAll(".tmr")], n = e.parentElement?.querySelector(".tmore"), r = () => {
			let n = t.filter((e) => !e.hidden).pop();
			return !!n && n.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom + .5;
		};
		t.forEach((e) => e.hidden = !1), e.classList.remove("tight"), n && (n.textContent = ""), r() && e.classList.add("tight");
		let i = 0;
		for (; r() && t.length - i > 1;) t[t.length - 1 - i++].hidden = !0;
		n && i && (n.textContent = `+${i}`);
	}
	_pinT;
	_pinAt = null;
	_pinFor(e) {
		return (t) => {
			if (t.button !== 0) return;
			let n = [t.clientX, t.clientY];
			this._pinAt = n, clearTimeout(this._pinT), this._pinT = window.setTimeout(() => {
				this._pinAt && (this._pinStop(), e(n[0], n[1]), this._suppress = Date.now() + 6e4);
			}, this._cfg.hold * 1e3);
		};
	}
	_pinDown = this._pinFor((e, t) => this._playInMenu(e, t, !1));
	_pinMove = (e) => {
		this._pinAt && Math.hypot(e.clientX - this._pinAt[0], e.clientY - this._pinAt[1]) > 8 && this._pinStop();
	};
	_pinStop = () => {
		clearTimeout(this._pinT), this._pinT = void 0, this._pinAt = null;
	};
	_playInMenu(e, t, n) {
		this._pinStop(), this._groupMenu(e, t, n, void 0, (e) => {
			this._markPrev = this._markNow, this._mark = e.key;
		});
	}
	_top = -1;
	_measureTop() {
		if (this._cfg?.height) return;
		let e = Math.max(0, Math.round(this.getBoundingClientRect().top + window.scrollY));
		e !== this._top && (this._top = e, this.style.setProperty("--hearth-top", `${e}px`));
	}
	_gT;
	_gAt = null;
	_press = {
		handleEvent: (e) => {
			this._fresh(), this._poke(), this._gdown(e);
		},
		capture: !0
	};
	_corner(e) {
		let t = e.target;
		if (!t.classList?.contains("tiles") && !t.classList?.contains("hearth")) return !1;
		for (let t of this.renderRoot.querySelectorAll(".tile, .stage")) {
			let n = t.getBoundingClientRect();
			for (let [t, r] of [
				[n.left, n.top],
				[n.right, n.top],
				[n.left, n.bottom],
				[n.right, n.bottom]
			]) if (Math.hypot(e.clientX - t, e.clientY - r) <= Gd) return !0;
		}
		return !1;
	}
	_gdown = (e) => {
		if (e.button !== 0 || this._menu || !this._corner(e)) return;
		let t = [e.clientX, e.clientY];
		this._gAt = t, clearTimeout(this._gT), this._gT = window.setTimeout(() => {
			this._gT = void 0, this._gAt && (this._gAt = null, this._chrome(t[0], t[1]));
		}, this._cfg.hold * 1e3);
	};
	_gmove = (e) => {
		this._gAt && Math.hypot(e.clientX - this._gAt[0], e.clientY - this._gAt[1]) > 8 && this._gstop();
	};
	_gstop = () => {
		clearTimeout(this._gT), this._gT = void 0, this._gAt = null;
	};
	_gctx = (e) => {
		this._corner(e) && (e.preventDefault(), this._gstop(), this._menu || this._chrome(e.clientX, e.clientY));
	};
	_chrome(e, t) {
		let n = this.renderRoot.querySelector(".hearth").getBoundingClientRect();
		this._menu = {
			id: ++this._menuSeq,
			x: e - n.left,
			y: t - n.top,
			items: [
				...Dc() ? [{
					label: "Show sidebar and header",
					act: () => this._setBars(!1)
				}] : [...Mc(this) && this._barsShown() ? [{
					label: "Hide sidebar and header",
					act: () => this._setBars(!0)
				}] : [], {
					label: this._narrowHa() ? "Open sidebar" : this._sidebarOpen() ? "Fold sidebar" : "Unfold sidebar",
					act: () => this._toggleSidebar()
				}],
				{
					label: "Settings",
					act: () => this._go("/config/dashboard")
				},
				{
					label: "Dashboards",
					act: () => this._go("/config/lovelace/dashboards")
				},
				...vc(this.hass, this._cfg.backgrounds) ? [{
					label: "Add pictures",
					act: () => this.renderRoot.querySelector("input.addpics")?.click()
				}] : []
			]
		}, this._suppress = Date.now() + 6e4, this._focusMenu = !0;
	}
	_addPics = async (e) => {
		let t = e.target, n = [...t.files ?? []];
		t.value = "";
		let r = this.hass;
		if (!n.length || !r) return;
		let i = await xc(r, this._cfg.backgrounds, n);
		i.ids.length && this._bd.added(i.ids);
		let a = (e) => `${e} picture${e === 1 ? "" : "s"}`, o = i.failed ? `${i.ids.length ? `${a(i.ids.length)} added; ` : ""}${a(i.failed)} could not be added` : `${a(i.ids.length)} added`;
		this.dispatchEvent(new CustomEvent("hass-notification", {
			detail: { message: o },
			bubbles: !0,
			composed: !0
		}));
	};
	_narrowHa() {
		return window.matchMedia("(max-width: 870px)").matches;
	}
	_sidebarOpen() {
		return this.hass?.dockedSidebar === "docked" && !this._narrowHa();
	}
	_barsShown() {
		let e = this.getBoundingClientRect();
		return e.left > 0 || e.top + window.scrollY > 0;
	}
	_setBars(e) {
		Oc(e), jc(this, e), window.setTimeout(() => this._measureTop(), 0);
	}
	_toggleSidebar() {
		this.dispatchEvent(new CustomEvent("hass-toggle-menu", {
			detail: { open: !this._sidebarOpen() },
			bubbles: !0,
			composed: !0
		}));
	}
	_go(e) {
		history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !1 } }));
	}
	_restT;
	_poke() {
		this._cfg.wall && (clearTimeout(this._restT), this._restT = window.setTimeout(() => this._rest(), this._cfg.rest_after * 1e3));
	}
	_rest() {
		if (this._g) return this._poke();
		this._closeMenu(), this._ms = null, this._close(), this._mark = null, this._asked = [], this._wday = null;
	}
	_key = (e) => {
		if (this._poke(), e.key === "Escape" && this._rng) this._rng = null;
		else {
			if (e.key === "Escape" && !this._open && this._menu) return this._closeMenu();
			if (e.key === "Escape" && !this._open && this._wday !== null) this._wday = null;
			else {
				if (this._ms && e.key === "Escape" && !this._g && !this._menu) return this._msClose();
				if (!this._ms && this._open === "music" && this._rail && e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !e.composedPath()[0]?.closest?.("input, textarea")) {
					let t = this._mlast.find((e) => e.key === this._markNow)?.lead ?? this._cfg.play_room;
					if (this._maHere(t)) return e.preventDefault(), this._msOpen(e.key);
				}
				e.key === "Escape" && this._open && (this._g ? (this._letGo(), this._closeMenu()) : this._menu ? this._closeMenu() : this._mq ? this._qClose() : this._mfavs ? this._mfavs = !1 : this._vol ? this._vol = null : this._row === null ? this._sel ? this._back() : this._close() : this._row = null);
			}
		}
	};
	_model(e, t = this._open) {
		let n = this.hass, r = e.find((e) => e.key === t);
		if (!n || !t || !r) return null;
		if (t === "energy") {
			let e = this._hist[`week:${this._cfg.entities.cost_today}`], i = _a(n, this._cfg, this._now, r, this._solarToday(), e ? e.pts ?? [] : null, this._energyMore());
			return {
				key: t,
				figures: i.figures,
				panels: i.panels,
				first: i.first,
				energy: i
			};
		}
		if (t === "climate") {
			let e = this._log[`day:${r.entity}`], i = e?.rows ? ns(e.rows, Z(this._now), this._now.getTime(), ts) : null, a = ys(n, this._cfg, this._now, r, i);
			return {
				key: t,
				figures: a.figures,
				panels: a.panels,
				first: a.first,
				climate: a
			};
		}
		return t === "house" ? {
			key: t,
			figures: [],
			panels: {},
			first: null,
			house: Ni(n, this._cfg, this._now)
		} : {
			key: t,
			figures: [],
			panels: {},
			first: null,
			music: !0
		};
	}
	_detail(e) {
		if (this._sel && this._row !== null && e) return e.panels[this._sel]?.rows[this._row]?.detail;
	}
	render() {
		let e = this.hass, t = this._theme(), n = this._rail;
		if (!e || !this._w) return D`<div class="hearth" style="--ground:${t.ground}"></div>`;
		let r = this._views();
		if (!r.length) return D`<div lang="en" class="hearth bare" style="--ground:${t.ground};--ink:${t.stage.ink}" data-version=${Nc}>
        <p class="nothing">Nothing to show yet. Edit this card to choose what Hearth shows.</p>
      </div>`;
		let i = this._model(r), a = i ? r.find((e) => e.key === i.key) : void 0;
		return D`
      <div
        lang="en"
        class="hearth ${n ? "rail" : "stack"} ${this._tall ? "tall" : ""} ${this._cfg.wall ? "wall" : ""} ${this._open ? "opened" : ""}"
        style="--ground:${t.ground};--raise:${t.raise}"
        data-version=${Nc}
        @click=${this._clickIn}
        @pointerdown=${this._press}
        @pointermove=${this._gmove}
        @pointerup=${this._gstop}
        @pointercancel=${this._gstop}
        @contextmenu=${this._gctx}
      >
        <div class="tiles">${r.map((e) => this._tile(e, t, n, i))}</div>
        ${n ? this._stageKeyed(i && a ? `o-${i.key}` : "rest", () => i && a ? this._openStage(a, t, i) : this._stage(t, r.find((e) => e.key === "music"))) : k}
        ${this._mq && this._open === "music" ? this._qWin(Bs(t.tone[(r.find((e) => e.key === "music") ?? r[0]).tone])) : k}
        ${this._menu ? this._mmenu(this._menu) : k}
        <input class="addpics" type="file" accept="image/*" multiple hidden @change=${this._addPics} />
        ${this._drag ? D`<div class="mghost ${this._drag.fav === void 0 ? "" : "f"}" aria-hidden="true"><span>${this._drag.label ?? this._drag.room}</span></div>` : k}
      </div>
    `;
	}
	_tile(e, t, n, r) {
		let i = t.tone[e.tone], a = this._open === e.key, o = !n && !!this._open && !a, s = this._said(e), c = [
			e.name,
			e.head,
			s
		].filter(Boolean).join(". "), l = () => {
			let t = this._views();
			this._toggle(e.key, this._open === e.key ? null : this._model(t, e.key)?.first ?? null);
		}, u, d = [];
		if (o) u = D`<button class="hit" aria-label=${`${c}. Open`} @click=${l}></button>
        <span class="name">${e.name}</span><b class="bhead">${e.head}</b>`;
		else if (a && !n && r) u = this._openBody(e, i, r, !1);
		else if (a && n && e.key === "music") {
			let t = Oo(this.hass, this._cfg, this._now, this._asked).filter((e) => e.kind !== "idle"), n = this._target()?.key ?? this._markNow;
			u = D`<button class="hit" aria-label=${`${c}. Close`} aria-expanded="true" @click=${l}></button>
        <div class="top"><span class="name">${e.name}</span></div>
        ${e.tone === "trouble" ? D`<div class="bottom"><div class="words"><div class="head">${e.head}</div></div></div>` : k}
        ${t.length ? D`<div class="tz">
              ${t.map((e) => D`<div
                    class="${e.key === n ? "on" : ""} ${e.playing ? "" : "paused"}"
                    role="button"
                    tabindex="0"
                    aria-label=${`${wo(this.hass, this._cfg, e)} in ${e.rooms.map((e) => e.name).join(", ")}. Mark`}
                    @click=${(t) => this._pickGroup(t, e.key, null)}
                    @keydown=${(t) => this._pickGroup(t, e.key, null)}
                  >
                    <span class="zc">${this._art(e.cover)}</span><span class="zw"><b>${e.rooms.map((e) => e.name).join(", ")}</b><small>${wo(this.hass, this._cfg, e)}</small></span>
                  </div>`)}
            </div>` : e.tone === "trouble" ? k : D`<div class="tz"><p class="tzq">Nothing playing</p></div>`}`;
		} else u = e.key === "music" && e.tone !== "trouble" && (d = this._tileGroups()).length > 1 ? this._musicRows(e, d, a, l) : D`
        <button class="hit" aria-label=${c} aria-expanded=${String(a)} @click=${l}></button>
        <div class="top">
          <span class="name">${e.name}</span>
          ${e.key === "energy" && e.meter !== void 0 ? this._meter(e.meter) : k}
          ${e.key === "music" && e.cover ? D`<span class="tcov">${this._art(e.cover)}</span>` : k}
        </div>
        <div class="bottom">
          <div class="words">
            <div class="head">${e.head}</div>
            <div class="sub">${s}</div>
          </div>
          ${n && a && e.key === "house" ? k : this._control(e)}
        </div>
      `;
		return D`<section
      @click=${a && !n ? this._upTap : k}
      class="tile t-${e.key} ${o ? "shut" : ""} ${a && !n ? "open" : ""}"
      data-tone=${e.tone}
      style=${Bs(i) + (a && !n && e.key === "house" ? `;${bd(t.dark)}` : "")}
    >
      ${u}
    </section>`;
	}
	_meter(e) {
		if (e === null) return D`<span class="meter">No data</span>`;
		let t = Math.max(0, Math.min(100, Math.round(e)));
		return D`<span class="meter"><span class="tr"><span class="fl" style="width:${t}%"></span></span>${t}%</span>`;
	}
	_control(e) {
		if (e.key === "climate" && e.setpoint !== void 0) return this._stepper(e.entity, e.setpoint);
		if (e.key === "music") {
			let t = this._pend[`play:${e.entity}`], n = !!t && !t.failed;
			return D`<button
        class="ctl play ${n ? "pend" : ""}"
        aria-label=${n ? t.want === "playing" ? "Starting" : "Pausing" : e.playing ? "Pause" : "Play"}
        aria-busy=${String(n)}
        @click=${() => this._playTap(e)}
      >
        ${e.playing ? D`<span class="bars"><i></i><i></i></span>` : D`<span class="tri"></span>`}
      </button>`;
		}
		return e.key === "house" && e.lock && e.lockEntity ? this._lockChip(e.lockEntity, this._cfg.entities.lock.name, e.lock, e.locks) : k;
	}
	_openBody(e, t, n, r) {
		let i = n.energy;
		if (r && n.house) return this._houseMap(n.house, e.tone === "trouble");
		if (r && n.climate) return this._climate(n, t);
		if (r && n.energy) return this._energy(n, t);
		if (n.music) return this._musicOpen(e, r);
		let a = this._said(e);
		return D`
      <div class="ohrow">
        <div class="ohead">
          <button class="ohit" aria-expanded="true" aria-label=${`${e.name}. ${e.head}. ${a}. Close`} @click=${this._close}></button>
          ${r ? k : D`<div class="top"><span class="name">${e.name}</span>${i && e.meter !== void 0 ? this._meter(e.meter) : k}</div>`}
          <div class="words">
            <div class="head">${e.head}</div>
            <div class="sub">${a}</div>
          </div>
        </div>
        ${this._band(n)}
      </div>
      ${n.house ? this._houseMap(n.house, e.tone === "trouble") : n.climate ? this._climate(n, t) : this._energy(n, t)}
    `;
	}
	_band(e) {
		let t = e.climate?.ctl;
		return !t || t.setpoint === null || e.climate?.zones ? k : D`<div class="band">${this._stepper(t.entity, t.setpoint)}</div>`;
	}
	_openStage(e, t, n) {
		let r = t.tone[e.tone];
		return D`<section @click=${this._upTap} class="stage eopen o-${n.key}" data-tone=${e.tone} style=${Bs(r) + (n.key === "house" ? `;${bd(t.dark)}` : "")}>
      ${this._openBody(e, r, n, !0)}
    </section>`;
	}
	_stageKey(e) {
		if (e === this._sk) return;
		let t = this._sk;
		this._sk = e;
		let n = this.renderRoot.querySelector(".hearth > .stage:not(.ghost)");
		t && n && !Ud() && (this._slide = {
			el: n,
			x: n.offsetLeft,
			y: n.offsetTop,
			w: n.offsetWidth,
			h: n.offsetHeight,
			open: e !== "rest"
		});
	}
	_stageKeyed(e, t) {
		return this._stageKey(e), $e(e, t());
	}
	_slideRun() {
		let e = this._slide;
		if (!e) return;
		this._slide = null;
		let t = this.renderRoot.querySelector(".hearth"), n = t?.querySelector(":scope > .stage:not(.ghost)");
		if (!t || !n || n === e.el || e.el.isConnected) return;
		for (let e of t.querySelectorAll(":scope > .ghost")) e.remove();
		let r = e.el;
		r.classList.add("ghost"), r.setAttribute("aria-hidden", "true"), r.inert = !0, Object.assign(r.style, {
			position: "absolute",
			left: `${e.x}px`,
			top: `${e.y}px`,
			width: `${e.w}px`,
			height: `${e.h}px`,
			margin: "0",
			pointerEvents: "none",
			zIndex: e.open ? "0" : "2"
		}), e.open ? t.insertBefore(r, n) : t.appendChild(r);
		let i = e.w, a = "22px", o = {
			duration: 320,
			easing: "cubic-bezier(0.2, 0.8, 0.2, 1)"
		}, s = [{
			transform: "none",
			clipPath: `inset(0 0 0 0 round ${a})`,
			opacity: 1
		}, {
			transform: `translateX(${i * .3}px)`,
			clipPath: `inset(0 ${i * .3}px 0 0 round ${a})`,
			opacity: .2
		}], c = [{
			transform: `translateX(${-i}px)`,
			clipPath: `inset(0 0 0 ${i}px round ${a})`
		}, {
			transform: "none",
			clipPath: `inset(0 0 0 0 round ${a})`
		}];
		n.style.zIndex = "1";
		let l = n.animate(e.open ? c : [...s].reverse(), o);
		l.onfinish = l.oncancel = () => n.style.zIndex = "";
		let u = r.animate(e.open ? s : [...c].reverse(), {
			...o,
			fill: "forwards"
		});
		u.onfinish = u.oncancel = () => r.remove();
	}
	_toggleMusic = () => {
		this._mhid = !this._mhid;
		try {
			this._mhid ? localStorage.setItem(Hd, "hidden") : localStorage.removeItem(Hd);
		} catch {}
		this.requestUpdate();
	};
	_stage(e, t) {
		let n = this._target(), r = this._favs(n?.lead ?? this._cfg.play_room), i = Ko(this.hass, this._cfg, this._now, t, r, n ? {
			lead: n.lead,
			rooms: n.rooms.map((e) => e.name)
		} : void 0), a = Ja(this.hass, this._cfg), o = Q(this.hass, this._cfg, i.player), s = e.tone[i.loadedTone], c = e.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.1)", l = this._bd.layers, [u, d, f] = [
			1,
			3,
			5
		].map((t) => parseInt(e.stage.bg.slice(t, t + 2), 16)), p = (e) => `rgba(${u},${d},${f},${e})`, m = l.length ? `;--card:${p(.86)};--pool:${p(e.dark ? .5 : .4)};--glow:${e.dark ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"};--lift:${e.dark ? "0 12px 28px rgba(0,0,0,.42), 0 2px 6px rgba(0,0,0,.3)" : "0 10px 24px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.12)"}` : "", h = p(.5);
		return this._wday === null ? Ud() && (this._hLast = null) : this._hLast = this._wday, D`
      <section
        class="stage rest ${l.length ? "pic" : ""}"
        style="${Bs(e.stage)};--fbg:${s.bg};--fink:${s.ink};--cov:${c};--veil:${h}${m}"
        @click=${(e) => {
			e.target.closest("button") || (this._wday = null);
		}}
      >
        ${l.length ? D`<div class="pics" aria-hidden="true">
              ${Qe(l, (e) => e.key, (e) => D`<img class=${e.on ? "on" : ""} src=${e.url} alt="" />`)}
            </div>` : k}
        ${i.favorites.length ? D`<button class="rtop" aria-label=${`${i.clock}, ${i.date}. ${this._mhid ? "Show" : "Hide"} the favorites`} aria-pressed=${String(this._mhid)} @click=${this._toggleMusic}>
              <div class="clock">${i.clock}</div>
              <div class="date">${i.date}</div>
            </button>` : D`<div class="rtop">
              <div class="clock">${i.clock}</div>
              <div class="date">${i.date}</div>
            </div>`}
        ${i.favorites.length ? D`<div class="rmid ${this._mhid ? "hid" : ""}">
              <button
                class="label pin"
                aria-haspopup="menu"
                aria-label=${`${i.playIn}. Choose where`}
                @pointerdown=${this._pinDown}
                @pointermove=${this._pinMove}
                @pointerup=${this._pinStop}
                @pointercancel=${this._pinStop}
                @contextmenu=${(e) => {
			e.preventDefault(), this._playInMenu(e.clientX, e.clientY, !1);
		}}
                @click=${(e) => this._playInMenu(e.clientX, e.clientY, e.detail === 0)}
              >
                ${i.playIn}
              </button>
              <div class="favs">
                ${i.favorites.map((e) => {
			let t = r.find((t) => t.name === e.name) ?? {
				name: e.name,
				id: null,
				kind: null
			}, s = o ? e.loaded && this._isOn(i.player, !0, t) : this._tookOn(i.player, t), c = this._pend[`fav:${i.player}:${t.id ?? t.name}`], l = !!c && !c.failed;
			return D`<button
                    class="fav ${s ? "on" : ""} ${l ? "pend" : ""}"
                    aria-pressed=${String(s)}
                    aria-busy=${String(l)}
                    @click=${() => n ? this._favOn(n, t) : this._favTap(i.player, t, s, s ? null : a.ids)}
                    @pointerdown=${this._pinFor((e, n) => this._favMenu(t, e, n, !1))}
                    @pointermove=${this._pinMove}
                    @pointerup=${this._pinStop}
                    @pointercancel=${this._pinStop}
                    @contextmenu=${(e) => {
				e.preventDefault(), this._pinStop(), this._favMenu(t, e.clientX, e.clientY, !1);
			}}
                  >
                    <span class="cov">${this._art(t.thumb)}</span><span>${c?.failed ? "No answer" : e.name}</span>
                  </button>`;
		})}
              </div>
            </div>` : k}
        ${i.weather ? D`<div class="wx">
              <div
                class="hwrap ${this._wday === null ? "" : "on"}"
                @transitionend=${(e) => {
			e.target === e.currentTarget && this._wday === null && this._hLast !== null && (this._hLast = null, this.requestUpdate());
		}}
              >
                <div>${this._dayHours(e.dark, this._wday ?? this._hLast)}</div>
              </div>
              <button @click=${() => this._more(i.weather)} style="--gbg:${e.stage.bg}">
                ${i.temp ? D`<b class="deg">${i.temp}</b>` : k}
                <span class="cond"
                  >${i.glyph ? qs(i.glyph, i.cond) : D`<span>${i.cond}</span>`}${i.feels ? D`<span>${i.feels}</span>` : k}</span
                >
              </button>
              <div class="fc">${this._forecast.map((t, n) => this._day(t, e.dark, n))}</div>
            </div>` : k}
      </section>
    `;
	}
}, Yd = (e, t) => Object.prototype.hasOwnProperty.call(e, t), Xd = (e, t) => JSON.stringify(e) === JSON.stringify(t), Zd = (e) => typeof e.preset == "string" && Yd(Qt, e.preset) ? Qt[e.preset] : {}, Qd = [
	...ai.filter((e) => e.name === "rooms"),
	...ai.filter((e) => ![
		"rooms",
		"preset",
		"merge",
		"discover"
	].includes(e.name)),
	...ai.filter((e) => e.name === "discover")
].map((e) => e.name === "rooms" ? {
	...e,
	schema: e.schema?.map((e) => {
		if (e.name !== "places") return e;
		let t = e.selector.object, { remove: n, ...r } = t.fields;
		return {
			...e,
			selector: { object: {
				...t,
				fields: r
			} }
		};
	})
} : e);
function $d(e, t) {
	let n = { ...Zd(e) };
	for (let r of Cr(e)) t?.[r] !== void 0 && t[r] !== null && (n[r] = Kt(t[r], n[r]));
	let r = Kt(n, e);
	return e.merge === !0 && e.places != null && (r.places = xr(n.places, e.places)), Array.isArray(r.places) && (r.places = r.places.filter((e) => !A(e) || e.remove !== !0)), r;
}
function ef(e, t, n) {
	if (Xd(t, n)) return e;
	if (n === void 0) return null;
	if (!A(t) || !A(n)) return n;
	let r = A(e) ? { ...e } : {};
	for (let e of /* @__PURE__ */ new Set([...Object.keys(t), ...Object.keys(n)])) Xd(t[e], n[e]) || (r[e] = ef(r[e], t[e], n[e]));
	return r;
}
var tf = (e) => String(e.name ?? "").trim().toLowerCase();
function nf(e, t) {
	let n = Array.isArray(e) ? e.filter(A) : [], r = Array.isArray(t) ? t.filter(A) : [];
	return [...n.filter((e) => !r.some((t) => t.name === e.name)).map((e) => ({
		name: e.name,
		remove: !0
	})), ...r.map((e) => {
		let t = n.find((t) => tf(t) === tf(e));
		return {
			...Object.fromEntries(Object.keys(t ?? {}).filter((t) => !Yd(e, t)).map((e) => [e, null])),
			...e
		};
	})];
}
function rf(e, t, n, r, i) {
	let a = wi(t, n, r), o = { ...e }, s = Zd(e), c = Cr(e);
	for (let l of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(r)])) if (!Xd(n[l], r[l])) {
		if (l === "places") {
			let t = Array.isArray(a[l]) ? a[l].map((e) => A(e) ? {
				...e,
				lights: e.lights ?? []
			} : e) : [];
			if (e.merge === !0) {
				let { places: n, ...r } = e;
				o[l] = nf($d(r, i)[l], t);
			} else o[l] = t;
		} else o[l] = c.some((e) => e === l) && s[l] === void 0 && e.merge !== !0 ? ef(t[l], t[l], a[l]) : ef(e[l], t[l], a[l]);
	}
	return o;
}
// src/card/icloud.ts
var af = 12, of = {
	id: ic,
	level: "accounts",
	title: "iCloud albums",
	filter: "",
	page: 0
}, sf = (e) => D`<ha-icon aria-hidden="true" .icon=${"mdi:" + e}></ha-icon>`, cf = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`, lf = class extends Le {
	static properties = {
		hass: { attribute: !1 },
		current: { attribute: !1 }
	};
	static styles = o`
    :host { display:block; width:100%; min-width:0; color:var(--primary-text-color); font:inherit;
      --soft:var(--secondary-background-color,#eef0f2); --line:var(--divider-color,#bcc3c9);
      --muted:var(--secondary-text-color,#646b73); --accent:var(--primary-color,#0877aa); }
    *,*::before,*::after { box-sizing:border-box; }
    h3,p,figure { margin:0; }
    button,input { color:inherit; font:inherit; }
    button { border:0; background:transparent; cursor:pointer; }
    button:disabled { cursor:default; opacity:.55; }
    button:focus-visible,input:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
    header { display:flex; gap:10px; align-items:center; margin-block:4px 14px; }
    header .name { min-width:0; flex:1; }
    h3 { font-size:clamp(20px,4vw,25px); line-height:1.12; letter-spacing:-.03em; overflow-wrap:anywhere; }
    .meta,.range,.status { color:var(--muted); font-size:13px; line-height:1.4; }
    .meta { margin-top:3px; }
    .icon { flex:none; display:grid; place-items:center; width:44px; height:44px; border-radius:50%; }
    .icon:hover,.icon:focus-visible { background:var(--soft); }
    ha-icon { --mdc-icon-size:21px; }
    .primary,.secondary { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:42px;
      padding:8px 15px; border-radius:22px; font-size:14px; font-weight:650; line-height:1.25; }
    .primary { background:var(--accent); color:var(--text-primary-color,#fff); }
    .secondary { background:var(--soft); }
    .primary ha-icon,.secondary ha-icon { --mdc-icon-size:18px; }
    input { width:100%; border:1px solid var(--line); border-radius:10px; background:transparent;
      padding:10px 12px; min-height:42px; margin-bottom:10px; }
    .directories { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr)); gap:5px 10px; }
    .directory { display:flex; align-items:center; width:100%; text-align:start; gap:10px; min-height:49px;
      background:var(--soft); border-radius:9px; padding:7px 10px; }
    .directory span { flex:1; overflow-wrap:anywhere; font-size:15px; font-weight:600; }
    .directory ha-icon { color:var(--muted); --mdc-icon-size:19px; }
    .directory:hover,.photo:hover,.secondary:hover { filter:brightness(.93); }
    .grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px; }
    .photo { position:relative; overflow:hidden; border-radius:8px; padding:0; background:var(--soft); aspect-ratio:1.35;
      color:var(--muted); font-size:12px; display:grid; place-items:center; }
    .photo img { width:100%; height:100%; object-fit:cover; }
    .photo .fallback { max-width:100%; padding:6px; overflow-wrap:anywhere; line-height:1.2; }
    .photo[data-selected] { outline:3px solid var(--accent); outline-offset:-3px; }
    .photo[data-selected]::after { content:""; position:absolute; inset:0; border:3px solid var(--accent); border-radius:inherit; }
    footer { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:12px; }
    nav { display:flex; align-items:center; gap:4px; margin-inline-start:auto; }
    .range { font-variant-numeric:tabular-nums; }
    .preview { aspect-ratio:1.75; max-height:320px; display:grid; place-items:center; overflow:hidden; position:relative;
      background:var(--soft); border-radius:10px; }
    .preview img { width:100%; height:100%; position:absolute; inset:0; object-fit:contain; }
    .preview .status { padding:16px; text-align:center; }
    .status:not(:empty) { margin-top:8px; }
    @container (max-width:380px) { .grid {grid-template-columns:repeat(3,minmax(0,1fr))} }
    section { container-type:inline-size; }
    @media (max-width:480px) { .grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  `;
	trail = [];
	place = { ...of };
	items = [];
	selected = -1;
	lastPhoto = -1;
	loading = !1;
	error = "";
	busy = !1;
	detailSeq = 0;
	browseSeq = 0;
	image;
	previewing = !1;
	imported = /* @__PURE__ */ new Set();
	thumbnailUrls = /* @__PURE__ */ new Map();
	thumbnailFailures = /* @__PURE__ */ new Set();
	queue = [];
	workers = 0;
	thumbSeq = 0;
	firstUpdated() {
		this.start();
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.start();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), ++this.browseSeq, this.clearPreview(), this.clearThumbnails();
	}
	start() {
		if (this.trail = [], this.current) {
			let e = this.current.slice(0, this.current.lastIndexOf("/")), t = e.slice(0, e.lastIndexOf("/"));
			return this.trail = [
				{ ...of },
				{
					...of,
					id: t,
					level: "collections"
				},
				{
					...of,
					id: e,
					level: "albums",
					title: e.endsWith("/shared") ? "Shared albums" : "iCloud albums"
				}
			], this.open({
				...of,
				id: this.current,
				title: "Album",
				level: "photos"
			});
		}
		return this.open({ ...of });
	}
	clearPreview() {
		++this.detailSeq, this.previewing = !1, this.image && URL.revokeObjectURL(this.image.url), this.image = void 0;
	}
	clearThumbnails() {
		++this.thumbSeq, this.queue = [];
		for (let e of this.thumbnailUrls.values()) URL.revokeObjectURL(e);
		this.thumbnailUrls.clear(), this.thumbnailFailures.clear();
	}
	searchResults() {
		let e = this.place.filter.trim().toLocaleLowerCase();
		return e ? this.items.filter((t) => t.title.toLocaleLowerCase().includes(e)) : this.items;
	}
	pageItems() {
		let e = this.place.page * af;
		return this.searchResults().slice(e, e + af);
	}
	loadPage() {
		this.clearThumbnails(), this.place.level === "photos" && (this.queue = this.pageItems(), this.fillWorkers()), this.requestUpdate();
	}
	fillWorkers() {
		let e = this.thumbSeq;
		for (; this.workers < 3 && this.queue.length;) {
			let t = this.queue.shift();
			this.workers++, dc(this.hass, t).then((n) => {
				e === this.thumbSeq ? this.thumbnailUrls.set(t.media_content_id, n) : URL.revokeObjectURL(n);
			}).catch(() => {
				e === this.thumbSeq && this.thumbnailFailures.add(t.media_content_id);
			}).finally(() => {
				this.workers--, e === this.thumbSeq && this.requestUpdate(), this.fillWorkers();
			});
		}
	}
	async open(e, t = !0) {
		this.clearPreview(), this.clearThumbnails();
		let n = ++this.browseSeq;
		this.place = e, this.items = [], this.selected = this.lastPhoto = -1, this.error = "", this.loading = !0, this.requestUpdate(), this.updateComplete.then(() => {
			n === this.browseSeq && this.renderRoot.querySelector("h3")?.focus({ preventScroll: !0 });
		});
		try {
			let r = await sc(this.hass, e.id);
			if (n !== this.browseSeq) return;
			let i = e.level === "photos";
			if (this.items = r.children.filter((e) => oc(e.media_content_id) && (i ? e.media_class === "image" : e.can_expand)), i && e.id === this.current && e.title === "Album" && (e.title = r.title.split(" / ").pop() || "Album"), t && e.level === "accounts" && this.items.length === 1) return void this.enter(this.items[0]);
			if (t && e.level === "collections") {
				let e = this.items.find((e) => e.media_content_id.endsWith("/album"));
				if (e) return void this.enter(e);
			}
			e.page = Math.min(e.page, Math.max(0, Math.ceil(this.searchResults().length / af) - 1)), this.loadPage();
		} catch {
			n === this.browseSeq && (this.error = "Could not load iCloud. Check the connection in Home Assistant.");
		} finally {
			n === this.browseSeq && (this.loading = !1, this.requestUpdate());
		}
	}
	enter(e) {
		this.trail.push(this.place);
		let t = {
			accounts: "collections",
			collections: "albums",
			albums: "photos",
			photos: "photos"
		}[this.place.level], n = t === "photos" ? e.title : t === "albums" && e.media_content_id.endsWith("/shared") ? "Shared albums" : "iCloud albums";
		return this.open({
			id: e.media_content_id,
			level: t,
			title: n,
			page: 0,
			filter: ""
		});
	}
	back() {
		this.selected >= 0 ? (this.clearPreview(), this.selected = -1, this.error = "", this.requestUpdate(), this.updateComplete.then(() => this.renderRoot.querySelector(".photo[data-selected]")?.focus())) : this.trail.length ? this.open(this.trail.pop(), !1) : this.place.id === "media-source://icloud" ? this.dispatchEvent(new Event("close-picker")) : this.open({ ...of });
	}
	async selectPhoto(e) {
		let t = this.selected < 0;
		this.clearPreview();
		let n = this.detailSeq;
		this.selected = this.lastPhoto = e;
		let r = Math.floor(e / af);
		this.place.page !== r && (this.place.page = r, this.loadPage());
		let i = this.items[e];
		this.error = "", this.previewing = !0, this.requestUpdate(), t && this.updateComplete.then(() => {
			n === this.detailSeq && this.renderRoot.querySelector("h3")?.focus({ preventScroll: !0 });
		});
		try {
			let e = await fc(this.hass, i.media_content_id);
			if (n !== this.detailSeq) {
				URL.revokeObjectURL(e.url);
				return;
			}
			this.image = e;
		} catch {
			n === this.detailSeq && (this.error = "Full-size photo unavailable.");
		} finally {
			n === this.detailSeq && (this.previewing = !1, this.requestUpdate());
		}
	}
	async copy() {
		let e = this.items[this.selected];
		if (e && !this.busy && !this.imported.has(e.media_content_id) && vc(this.hass, "media-source://media_source/local/hearth")) {
			this.busy = !0, this.error = "", this.requestUpdate();
			try {
				let t = await fc(this.hass, e.media_content_id, !0).catch(() => void 0), n = t?.blob ?? this.image?.blob;
				if (t && URL.revokeObjectURL(t.url), !n) throw Error("Photo unavailable");
				let r = new File([n], e.title, { type: n.type.startsWith("image/") ? n.type : "" });
				if (!(await xc(this.hass, "media-source://media_source/local/hearth", [r])).ids.length) throw Error("Import failed");
				this.imported.add(e.media_content_id), this.dispatchEvent(new Event("photo-imported"));
			} catch {
				this.error = "Could not import this photo. Try again.";
			} finally {
				this.busy = !1, this.requestUpdate();
			}
		}
	}
	pageBy(e) {
		this.place.page += e, this.loadPage();
	}
	photoGrid() {
		return D`<div class="grid">${Qe(this.pageItems(), (e) => e.media_content_id, (e, t) => {
			let n = this.place.page * af + t, r = this.thumbnailUrls.get(e.media_content_id);
			return D`<button class="photo" aria-label=${e.title || `Photo ${n + 1}`} title=${e.title}
        ?data-selected=${n === this.lastPhoto} @click=${() => void this.selectPhoto(n)}>
        ${r ? D`<img src=${r} alt="">` : this.thumbnailFailures.has(e.media_content_id) ? D`<span class="fallback">${e.title}</span>` : sf("image-outline")}
      </button>`;
		})}</div>`;
	}
	directories() {
		return D`${this.items.length > 6 || this.place.filter ? D`<input type="search" aria-label="Find an album"
      placeholder="Find an album" .value=${this.place.filter} @input=${(e) => {
			this.place.filter = e.target.value, this.place.page = 0, this.requestUpdate();
		}}>` : k}
      <div class="directories">${Qe(this.pageItems(), (e) => e.media_content_id, (e) => D`<button class="directory"
        @click=${() => void this.enter(e)}>${sf(this.place.level === "accounts" ? "account-circle-outline" : "image-album")}
        <span>${e.title}</span>${sf("chevron-right")}</button>`)}</div>`;
	}
	navigation(e) {
		let t = e ? this.items.length : this.searchResults().length;
		if (t <= (e ? 1 : af)) return k;
		let n = e ? this.selected : this.place.page * af, r = e ? n + 1 : Math.min(n + af, t);
		return D`<nav aria-label=${e ? "Photo navigation" : "Pages"}>
      <button class="icon" aria-label=${e ? "Previous photo" : "Previous page"} ?disabled=${this.busy || n === 0}
        @click=${() => e ? void this.selectPhoto(n - 1) : this.pageBy(-1)}>${sf("chevron-left")}</button>
      <span class="range">${e ? n + 1 : `${n + 1}\u2013${r}`} / ${t}</span>
      <button class="icon" aria-label=${e ? "Next photo" : "Next page"} ?disabled=${this.busy || r === t}
        @click=${() => e ? void this.selectPhoto(n + 1) : this.pageBy(1)}>${sf("chevron-right")}</button>
    </nav>`;
	}
	render() {
		let e = this.place.level === "photos", t = this.items[this.selected], n = !!t, r = e && this.place.id === this.current, i = t && (this.image?.url || this.thumbnailUrls.get(t.media_content_id)), a = t && this.imported.has(t.media_content_id), o = n ? "Back to album" : e ? "Back to albums" : "Back";
		return D`<section><header>
      ${this.trail.length || n || this.place.id !== "media-source://icloud" ? D`<button class="icon" aria-label=${o}
        title=${o} ?disabled=${this.busy} @click=${this.back}>${sf("arrow-left")}</button>` : k}
      <div class="name"><h3 tabindex="-1">${this.place.title}</h3>
        ${e && !this.loading ? D`<p class="meta">${n ? t.title : cf(this.items.length, "photo")}
          ${r && !n ? "· Following" : k}</p>` : k}</div>
      ${e && !n && !r && !this.loading && !this.error ? D`<button class="primary"
        @click=${() => this.dispatchEvent(new CustomEvent("follow-album", { detail: this.place.id }))}>Follow album</button>` : k}
      <button class="icon" aria-label="Close iCloud picker" title="Close" ?disabled=${this.busy}
        @click=${() => this.dispatchEvent(new Event("close-picker"))}>${sf("close")}</button>
    </header>
    ${this.loading ? k : n ? D`<figure class="preview">
      ${i ? D`<img src=${i} alt=${t.title}>` : D`<span class="status">${this.previewing ? "Loading preview..." : "Preview unavailable"}</span>`}
    </figure>` : e ? this.photoGrid() : this.directories()}
    <p class="status" role="status">${this.error || (this.loading ? "Loading..." : !n && !this.searchResults().length ? this.place.filter ? "No matching albums." : e ? "No photos in this album." : "No albums available." : "")}</p>
    <footer>
      ${t && vc(this.hass, "media-source://media_source/local/hearth") ? D`<button class="secondary" ?disabled=${this.busy || a}
        @click=${this.copy}>${sf(a ? "check" : "download-outline")}${a ? "Imported to Hearth" : this.busy ? "Importing..." : "Import photo"}</button>` : k}
      ${this.navigation(n)}
    </footer></section>`;
	}
};
customElements.get("hearth-cloud-picker") || customElements.define("hearth-cloud-picker", lf);
// src/card/editor.ts
var uf = (e) => `${e} picture${e === 1 ? "" : "s"}`;
async function df() {
	if (!customElements.get("ha-form")) try {
		await ((await window.loadCardHelpers?.())?.createCardElement({
			type: "tile",
			entity: "sun.sun"
		})?.constructor)?.getConfigElement?.();
	} catch {}
}
var ff = class extends Le {
	static properties = {
		hass: { attribute: !1 },
		_view: { state: !0 },
		_ready: { state: !0 },
		_helper: { state: !0 },
		_pics: { state: !0 },
		_busy: { state: !0 },
		_note: { state: !0 },
		_arm: { state: !0 },
		_cloudOpen: { state: !0 }
	};
	static styles = o`
    .pics { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--divider-color, #ccc); }
    .pics-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
    .pics-head h3 { margin:0; }
    ha-form[hidden] { display:none; }
    .pics h3 { margin: 0 0 8px; font-size: 16px; font-weight: 500; }
    .pics h3 small { font-weight: 400; color: var(--secondary-text-color); margin-left: 8px; }
    .pics p { margin: 0 0 8px; color: var(--secondary-text-color); font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 6px; margin-bottom: 10px; }
    .grid div { position: relative; aspect-ratio: 16 / 10; border-radius: 6px; overflow: hidden; background: var(--secondary-background-color, #eee); }
    .grid img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .grid button { position: absolute; top: 2px; right: 2px; min-width: 28px; height: 28px; padding: 0 6px; border: 0; border-radius: 14px; background: rgba(0, 0, 0, 0.6); color: #fff; font: inherit; font-size: 13px; cursor: pointer; }
    .grid button.arm { background: var(--error-color, #db4437); }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .row button { min-height: 36px; padding: 0 14px; border-radius: 18px; border: 1px solid var(--primary-color, #03a9f4); background: none; color: var(--primary-color, #03a9f4); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; }
    .row button.main { background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
    .row button:disabled { opacity: 0.5; cursor: default; }
    .pics.over { outline: 2px dashed var(--primary-color, #03a9f4); outline-offset: 4px; }
    .note { margin-top: 8px; font-size: 14px; }
  `;
	_config = {};
	_effective = {};
	_valuesKey = "";
	constructor() {
		super(), this._view = null, this._ready = !!customElements.get("ha-form"), this._helper = (e) => e.name === "rooms" ? "Add, edit or remove the rooms shown on this dashboard. Choose each room's lights, sensors and speakers. Home Assistant's areas and devices are not changed." : e.name === "energy" ? "Power now and what today cost." : e.name === "climate" ? "Heating, cooling and the rooms' temperatures." : e.name === "discover" ? "Automatically fill sections you have not configured from Home Assistant's areas, devices and Energy dashboard." : Ar(e), this._pics = null, this._busy = "", this._note = "", this._arm = null;
	}
	connectedCallback() {
		super.connectedCallback(), this._ready || (df(), customElements.whenDefined("ha-form").then(() => this._ready = !0));
	}
	setConfig(e) {
		ki(e), this._config = e, this._valuesKey = "", this._hint();
	}
	_found = null;
	_from = [];
	_eprefs = null;
	_asked = !1;
	_hint() {
		let e = Cr(this._config), t = this.hass;
		if (e.length && t) {
			e.includes("energy") && !this._asked && t.callWS && (this._asked = !0, (async () => {
				let e = await t.callWS({ type: "energy/get_prefs" }).catch(() => null), n = e ? await t.callWS({ type: "energy/info" }).catch(() => null) : null;
				this._eprefs = {
					prefs: e ?? null,
					info: n ?? null
				}, this._from = [], this._hint();
			})());
			let n = [
				t.entities,
				t.devices,
				t.areas,
				t.floors,
				Object.keys(t.states).length,
				this._eprefs
			];
			(n.length !== this._from.length || n.some((e, t) => e !== this._from[t])) && (this._from = n, this._found = vn(t, this._eprefs));
		} else this._found = null, this._from = [];
		let n = $d(this._config, this._found), r = JSON.stringify(n);
		r !== this._valuesKey && (this._valuesKey = r, this._effective = n, this._view = yi(n));
	}
	willUpdate(e) {
		e.has("hass") && this._hint();
	}
	render() {
		return this._view ? this._ready ? D`<ha-form
        ?hidden=${this._cloudOpen}
        .hass=${this.hass}
        .data=${this._view}
        .schema=${Qd}
        .computeLabel=${(e) => e.name === "places" ? "Rooms" : kr(e)}
        .computeHelper=${this._helper}
        @value-changed=${this._changed}
      ></ha-form
       >${this._cloudOpen ? D`<hearth-cloud-picker .hass=${this.hass} .current=${oc(this._source) ? this._source : ""}
        @close-picker=${this._closeCloud}
        @follow-album=${(e) => {
			this._set(e.detail), this._closeCloud();
		}}
        @photo-imported=${() => {
			this._source === "media-source://media_source/local/hearth" && this._list(ac);
		}}
      ></hearth-cloud-picker>` : this._picsSection()}` : D`<p>Loading the form...</p>` : k;
	}
	_closeCloud() {
		this._cloudOpen = !1, this.updateComplete.then(() => this.renderRoot.querySelector(".open-cloud")?.focus());
	}
	_picsHeader(e) {
		return D`<div class="pics-head"><h3>Pictures<small>${e}</small></h3>
      ${this.hass?.callWS ? D`<div class="row"><button class="open-cloud" ?disabled=${!!this._busy}
        @click=${() => {
			this._cloudOpen = !0;
		}}>${oc(this._source) ? "Browse iCloud album" : "Choose iCloud album"}</button></div>` : k}
    </div>`;
	}
	get _source() {
		try {
			return wr(this._config).backgrounds;
		} catch {
			return "";
		}
	}
	_listed = "";
	_albumId = "";
	_albumName = "";
	async _nameAlbum(e) {
		this._albumId = e, this._albumName = "";
		let t = await sc(this.hass, e.slice(0, e.lastIndexOf("/"))).catch(() => null);
		t && this._albumId === e && (this._albumName = t.children.find((t) => t.media_content_id === e)?.title ?? "", this.requestUpdate());
	}
	async _list(e) {
		let t = this.hass;
		if (!t?.callWS) return;
		this._listed = e;
		let n = await yc(t, e);
		this._listed === e && (this._pics = n.map((e) => ({
			id: e,
			url: null
		})), await Promise.all(n.map(async (n) => {
			let r = await t.callWS({
				type: "media_source/resolve_media",
				media_content_id: n
			}).catch(() => null);
			this._listed === e && this._pics && (this._pics = this._pics.map((e) => e.id === n ? {
				...e,
				url: r?.url ?? null
			} : e));
		})));
	}
	updated() {
		let e = this._source;
		oc(e) && this.hass?.callWS && this._albumId !== e && this._nameAlbum(e), oc(e) || (this._albumId = ""), !e || e === "starter" || oc(e) ? (this._listed = "", this._pics = null) : e !== this._listed && this.hass?.callWS && this._list(e);
	}
	_status() {
		return this._busy || this._note ? D`<div class="note">${this._busy || this._note}</div>` : k;
	}
	_picsSection() {
		let e = this.hass, t = this._source;
		if (!e) return k;
		if (!t) return D`<div class="pics">${this._picsHeader("Off")}</div>`;
		if (oc(t)) return D`<div class="pics">
      ${this._picsHeader(this._albumId === t && this._albumName ? `iCloud / ${this._albumName}` : "Following iCloud album")}
      <div class="row"><button @click=${() => {
			this._cloudOpen = !1, this._set(ac);
		}}>Use the Hearth folder</button>
      <button @click=${() => {
			this._cloudOpen = !1, this._set(Qs);
		}}>Use the starter set online</button></div>
    </div>`;
		if (t === "starter") return D`<div class="pics">
        ${this._picsHeader("the starter set, online")}
        <p>${ec.length} public-domain paintings and photos, loaded from the Art Institute of Chicago and Wikimedia Commons.</p>
        <div class="row">
          ${vc(e, "media-source://media_source/local/hearth") ? D`<button class="main" ?disabled=${!!this._busy} @click=${() => this._copy(ac, !0)}>Copy them into Home Assistant</button>` : k}
          <button ?disabled=${!!this._busy} @click=${() => this._set(ac)}>Use a folder</button>
        </div>
        ${this._status()}
      </div>`;
		let n = vc(e, t), r = this._pics ?? [];
		return D`<div
      class="pics"
      @dragover=${(e) => {
			n && (e.preventDefault(), e.currentTarget.classList.add("over"));
		}}
      @dragleave=${(e) => e.currentTarget.classList.remove("over")}
      @drop=${(e) => {
			e.currentTarget.classList.remove("over"), n && (e.preventDefault(), this._add([...e.dataTransfer?.files ?? []].filter((e) => e.type.startsWith("image/")), t));
		}}
    >
      ${this._picsHeader(this._pics ? uf(r.length) : "")}
      ${r.length ? D`<div class="grid">
            ${Qe(r, (e) => e.id, (e) => D`<div>
                ${e.url ? D`<img src=${e.url} alt="" loading="lazy" />` : k}
                ${n ? D`<button class=${this._arm === e.id ? "arm" : ""} aria-label=${this._arm === e.id ? "Remove" : `Remove ${e.id.split("/").pop()}`} @click=${() => this._remove(e.id)}>
                      ${this._arm === e.id ? "Remove" : "×"}
                    </button>` : k}
              </div>`)}
          </div>` : k}
      <div class="row">
        ${n ? D`<button class="main" ?disabled=${!!this._busy} @click=${() => this.renderRoot.querySelector("input.add")?.click()}>Add pictures</button>
              <input
                class="add"
                type="file"
                accept="image/*"
                multiple
                hidden
                @change=${(e) => {
			let n = e.target, r = [...n.files ?? []];
			n.value = "", this._add(r, t);
		}}
              />
              <button ?disabled=${!!this._busy} @click=${() => this._copy(t, !1)}>Add the starter set</button>` : k}
        <button ?disabled=${!!this._busy} @click=${() => this._set(Qs)}>Use the starter set online</button>
      </div>
      ${this._status()}
    </div>`;
	}
	_set(e) {
		this._arm = null, this._write(Ti(this._config, e));
	}
	_says(e, t, n) {
		return t ? `${uf(e)} ${n}; ${uf(t)} could not be` : `${uf(e)} ${n}`;
	}
	async _add(e, t) {
		let n = this.hass;
		if (!n || !e.length || this._busy) return;
		this._note = "", this._busy = `Adding 1 of ${e.length}`;
		let r = await xc(n, t, e, (t) => this._busy = `Adding ${Math.min(t + 1, e.length)} of ${e.length}`);
		this._busy = "", this._note = this._says(r.ids.length, r.failed, "added"), await this._list(t);
	}
	async _copy(e, t) {
		let n = this.hass;
		if (!n || this._busy) return;
		this._note = "", this._busy = "Copying the starter set";
		let r = await Cc(n, e, (e, t) => this._busy = `Copying ${Math.min(e + 1, t)} of ${t}`);
		this._busy = "", this._note = r.ids.length || r.failed ? this._says(r.ids.length, r.failed, "copied") : "All there already", t && (r.ids.length || !r.failed) ? this._set(e) : await this._list(e);
	}
	async _remove(e) {
		let t = this.hass;
		t && (this._arm === e ? (this._arm = null, await wc(t, e) ? this._pics = (this._pics ?? []).filter((t) => t.id !== e) : this._note = "Could not remove it") : this._arm = e);
	}
	_changed(e) {
		e.stopPropagation(), this._view && this._write(rf(this._config, this._effective, this._view, e.detail.value, this._found));
	}
	_write(e) {
		this._config = e, this._valuesKey = "", this._hint(), this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: e },
			bubbles: !0,
			composed: !0
		}));
	}
}, pf = import.meta.url.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
if (!document.getElementById("hearth-font")) {
	let e = document.createElement("style");
	e.id = "hearth-font";
	let t = (e, t) => `@font-face{font-family:"Bricolage Grotesque";font-style:normal;font-weight:400 800;font-display:swap;src:url("${pf}fonts/${e}") format("woff2");unicode-range:${t}}`;
	e.textContent = t("bricolage-latin.woff2", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD") + t("bricolage-latin-ext.woff2", "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"), document.head.appendChild(e);
}
customElements.get("hearth-card") || customElements.define("hearth-card", Jd), customElements.get("hearth-card-editor") || customElements.define("hearth-card-editor", ff);
var mf = window;
mf.customCards = mf.customCards ?? [], mf.customCards.some((e) => e.type === "hearth-card") || mf.customCards.push({
	type: "hearth-card",
	name: "Hearth",
	description: "Energy, Climate, Music and House at a glance."
}), console.info(`%c HEARTH %c ${Nc} `, "background:#1f4a8a;color:#fff;font-weight:700", "");

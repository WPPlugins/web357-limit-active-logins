(function(jsxRuntime, client, i18n, React3, ReactDOM2) {
  "use strict";
  function _interopNamespaceDefault(e) {
    const n = Object.create(null, { [Symbol.toStringTag]: { value: "Module" } });
    if (e) {
      for (const k in e) {
        if (k !== "default") {
          const d = Object.getOwnPropertyDescriptor(e, k);
          Object.defineProperty(n, k, d.get ? d : {
            enumerable: true,
            get: () => e[k]
          });
        }
      }
    }
    n.default = e;
    return Object.freeze(n);
  }
  const React3__namespace = /* @__PURE__ */ _interopNamespaceDefault(React3);
  /**
   * react-router v7.18.4
   *
   * Copyright (c) Remix Software Inc.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
  var ABSOLUTE_URL_REGEX = /^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i;
  var PROTOCOL_RELATIVE_URL_REGEX = /^[\\/]{2}/;
  function normalizeProtocolRelativeUrl(url, protocol) {
    return protocol + url.replace(/\\/g, "/");
  }
  var PopStateEventType = "popstate";
  function isLocation(obj) {
    return typeof obj === "object" && obj != null && "pathname" in obj && "search" in obj && "hash" in obj && "state" in obj && "key" in obj;
  }
  function createHashHistory(options = {}) {
    function createHashLocation(window2, globalHistory) {
      let {
        pathname = "/",
        search = "",
        hash = ""
      } = parsePath(window2.location.hash.substring(1));
      if (!pathname.startsWith("/") && !pathname.startsWith(".")) {
        pathname = "/" + pathname;
      }
      return createLocation(
        "",
        { pathname, search, hash },
        // state defaults to `null` because `window.history.state` does
        globalHistory.state && globalHistory.state.usr || null,
        globalHistory.state && globalHistory.state.key || "default"
      );
    }
    function createHashHref(window2, to) {
      let base = window2.document.querySelector("base");
      let href = "";
      if (base && base.getAttribute("href")) {
        let url = window2.location.href;
        let hashIndex = url.indexOf("#");
        href = hashIndex === -1 ? url : url.slice(0, hashIndex);
      }
      return href + "#" + (typeof to === "string" ? to : createPath(to));
    }
    function validateHashLocation(location, to) {
      warning(
        location.pathname.charAt(0) === "/",
        `relative pathnames are not supported in hash history.push(${JSON.stringify(
          to
        )})`
      );
    }
    return getUrlBasedHistory(
      createHashLocation,
      createHashHref,
      validateHashLocation,
      options
    );
  }
  function invariant(value, message) {
    if (value === false || value === null || typeof value === "undefined") {
      throw new Error(message);
    }
  }
  function warning(cond, message) {
    if (!cond) {
      if (typeof console !== "undefined") console.warn(message);
      try {
        throw new Error(message);
      } catch (e) {
      }
    }
  }
  function createKey() {
    return Math.random().toString(36).substring(2, 10);
  }
  function getHistoryState(location, index) {
    return {
      usr: location.state,
      key: location.key,
      idx: index,
      masked: location.mask ? {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash
      } : void 0
    };
  }
  function createLocation(current, to, state = null, key, mask) {
    let location = {
      pathname: typeof current === "string" ? current : current.pathname,
      search: "",
      hash: "",
      ...typeof to === "string" ? parsePath(to) : to,
      state,
      // TODO: This could be cleaned up.  push/replace should probably just take
      // full Locations now and avoid the need to run through this flow at all
      // But that's a pretty big refactor to the current test suite so going to
      // keep as is for the time being and just let any incoming keys take precedence
      key: to && to.key || key || createKey(),
      mask
    };
    return location;
  }
  function createPath({
    pathname = "/",
    search = "",
    hash = ""
  }) {
    if (search && search !== "?")
      pathname += search.charAt(0) === "?" ? search : "?" + search;
    if (hash && hash !== "#")
      pathname += hash.charAt(0) === "#" ? hash : "#" + hash;
    return pathname;
  }
  function parsePath(path) {
    let parsedPath = {};
    if (path) {
      let hashIndex = path.indexOf("#");
      if (hashIndex >= 0) {
        parsedPath.hash = path.substring(hashIndex);
        path = path.substring(0, hashIndex);
      }
      let searchIndex = path.indexOf("?");
      if (searchIndex >= 0) {
        parsedPath.search = path.substring(searchIndex);
        path = path.substring(0, searchIndex);
      }
      if (path) {
        parsedPath.pathname = path;
      }
    }
    return parsedPath;
  }
  function getUrlBasedHistory(getLocation, createHref2, validateLocation, options = {}) {
    let { window: window2 = document.defaultView, v5Compat = false } = options;
    let globalHistory = window2.history;
    let action = "POP";
    let listener = null;
    let index = getIndex();
    if (index == null) {
      index = 0;
      globalHistory.replaceState({ ...globalHistory.state, idx: index }, "");
    }
    function getIndex() {
      let state = globalHistory.state || { idx: null };
      return state.idx;
    }
    function handlePop() {
      action = "POP";
      let nextIndex = getIndex();
      let delta = nextIndex == null ? null : nextIndex - index;
      index = nextIndex;
      if (listener) {
        listener({ action, location: history.location, delta });
      }
    }
    function push(to, state) {
      action = "PUSH";
      let location = isLocation(to) ? to : createLocation(history.location, to, state);
      if (validateLocation) validateLocation(location, to);
      index = getIndex() + 1;
      let historyState = getHistoryState(location, index);
      let url = history.createHref(location.mask || location);
      try {
        globalHistory.pushState(historyState, "", url);
      } catch (error) {
        if (error instanceof DOMException && error.name === "DataCloneError") {
          throw error;
        }
        window2.location.assign(url);
      }
      if (v5Compat && listener) {
        listener({ action, location: history.location, delta: 1 });
      }
    }
    function replace2(to, state) {
      action = "REPLACE";
      let location = isLocation(to) ? to : createLocation(history.location, to, state);
      if (validateLocation) validateLocation(location, to);
      index = getIndex();
      let historyState = getHistoryState(location, index);
      let url = history.createHref(location.mask || location);
      globalHistory.replaceState(historyState, "", url);
      if (v5Compat && listener) {
        listener({ action, location: history.location, delta: 0 });
      }
    }
    function createURL(to) {
      return createBrowserURLImpl(window2, to);
    }
    let history = {
      get action() {
        return action;
      },
      get location() {
        return getLocation(window2, globalHistory);
      },
      listen(fn) {
        if (listener) {
          throw new Error("A history only accepts one active listener");
        }
        window2.addEventListener(PopStateEventType, handlePop);
        listener = fn;
        return () => {
          window2.removeEventListener(PopStateEventType, handlePop);
          listener = null;
        };
      },
      createHref(to) {
        return createHref2(window2, to);
      },
      createURL,
      encodeLocation(to) {
        let url = createURL(to);
        return {
          pathname: url.pathname,
          search: url.search,
          hash: url.hash
        };
      },
      push,
      replace: replace2,
      go(n) {
        return globalHistory.go(n);
      }
    };
    return history;
  }
  function createBrowserURLImpl(windowImpl, to, isAbsolute = false) {
    let base = "http://localhost";
    if (windowImpl) {
      base = windowImpl.location.origin !== "null" ? windowImpl.location.origin : windowImpl.location.href;
    }
    invariant(base, "No window.location.(origin|href) available to create URL");
    let href = typeof to === "string" ? to : createPath(to);
    href = href.replace(/ $/, "%20");
    if (!isAbsolute && PROTOCOL_RELATIVE_URL_REGEX.test(href)) {
      href = base + href;
    }
    return new URL(href, base);
  }
  function matchRoutes(routes, locationArg, basename = "/") {
    return matchRoutesImpl(routes, locationArg, basename, false);
  }
  function matchRoutesImpl(routes, locationArg, basename, allowPartial, precomputedBranches) {
    let location = typeof locationArg === "string" ? parsePath(locationArg) : locationArg;
    let pathname = stripBasename(location.pathname || "/", basename);
    if (pathname == null) {
      return null;
    }
    let branches = flattenAndRankRoutes(routes);
    let matches = null;
    let decoded = decodePath(pathname);
    for (let i = 0; matches == null && i < branches.length; ++i) {
      matches = matchRouteBranch(
        branches[i],
        decoded,
        allowPartial
      );
    }
    return matches;
  }
  function flattenAndRankRoutes(routes) {
    let branches = flattenRoutes(routes);
    rankRouteBranches(branches);
    return branches;
  }
  function flattenRoutes(routes, branches = [], parentsMeta = [], parentPath = "", _hasParentOptionalSegments = false) {
    let flattenRoute = (route, index, hasParentOptionalSegments = _hasParentOptionalSegments, relativePath) => {
      let meta = {
        relativePath: relativePath === void 0 ? route.path || "" : relativePath,
        caseSensitive: route.caseSensitive === true,
        childrenIndex: index,
        route
      };
      if (meta.relativePath.startsWith("/")) {
        if (!meta.relativePath.startsWith(parentPath) && hasParentOptionalSegments) {
          return;
        }
        invariant(
          meta.relativePath.startsWith(parentPath),
          `Absolute route path "${meta.relativePath}" nested under path "${parentPath}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`
        );
        meta.relativePath = meta.relativePath.slice(parentPath.length);
      }
      let path = joinPaths([parentPath, meta.relativePath]);
      let routesMeta = parentsMeta.concat(meta);
      if (route.children && route.children.length > 0) {
        invariant(
          // Our types know better, but runtime JS may not!
          // @ts-expect-error
          route.index !== true,
          `Index routes must not have child routes. Please remove all child routes from route path "${path}".`
        );
        flattenRoutes(
          route.children,
          branches,
          routesMeta,
          path,
          hasParentOptionalSegments
        );
      }
      if (route.path == null && !route.index) {
        return;
      }
      branches.push({
        path,
        score: computeScore(path, route.index),
        routesMeta: routesMeta.map((meta2, i) => {
          let [matcher, params] = compilePath(
            meta2.relativePath,
            meta2.caseSensitive,
            i === routesMeta.length - 1
          );
          return {
            ...meta2,
            matcher,
            compiledParams: params
          };
        })
      });
    };
    routes.forEach((route, index) => {
      var _a;
      if (route.path === "" || !((_a = route.path) == null ? void 0 : _a.includes("?"))) {
        flattenRoute(route, index);
      } else {
        for (let exploded of explodeOptionalSegments(route.path)) {
          flattenRoute(route, index, true, exploded);
        }
      }
    });
    return branches;
  }
  function explodeOptionalSegments(path) {
    let segments = path.split("/");
    if (segments.length === 0) return [];
    let [first, ...rest] = segments;
    let isOptional = first.endsWith("?");
    let required = first.replace(/\?$/, "");
    if (rest.length === 0) {
      return isOptional ? [required, ""] : [required];
    }
    let restExploded = explodeOptionalSegments(rest.join("/"));
    let result = [];
    result.push(
      ...restExploded.map(
        (subpath) => subpath === "" ? required : [required, subpath].join("/")
      )
    );
    if (isOptional) {
      result.push(...restExploded);
    }
    return result.map(
      (exploded) => path.startsWith("/") && exploded === "" ? "/" : exploded
    );
  }
  function rankRouteBranches(branches) {
    branches.sort(
      (a, b) => a.score !== b.score ? b.score - a.score : compareIndexes(
        a.routesMeta.map((meta) => meta.childrenIndex),
        b.routesMeta.map((meta) => meta.childrenIndex)
      )
    );
  }
  var paramRe = /^:[\w-]+$/;
  var dynamicSegmentValue = 3;
  var indexRouteValue = 2;
  var emptySegmentValue = 1;
  var staticSegmentValue = 10;
  var splatPenalty = -2;
  var isSplat = (s) => s === "*";
  function computeScore(path, index) {
    let segments = path.split("/");
    let initialScore = segments.length;
    if (segments.some(isSplat)) {
      initialScore += splatPenalty;
    }
    if (index) {
      initialScore += indexRouteValue;
    }
    return segments.filter((s) => !isSplat(s)).reduce(
      (score, segment) => score + (paramRe.test(segment) ? dynamicSegmentValue : segment === "" ? emptySegmentValue : staticSegmentValue),
      initialScore
    );
  }
  function compareIndexes(a, b) {
    let siblings = a.length === b.length && a.slice(0, -1).every((n, i) => n === b[i]);
    return siblings ? (
      // If two routes are siblings, we should try to match the earlier sibling
      // first. This allows people to have fine-grained control over the matching
      // behavior by simply putting routes with identical paths in the order they
      // want them tried.
      a[a.length - 1] - b[b.length - 1]
    ) : (
      // Otherwise, it doesn't really make sense to rank non-siblings by index,
      // so they sort equally.
      0
    );
  }
  function matchRouteBranch(branch, pathname, allowPartial = false) {
    let { routesMeta } = branch;
    let matchedParams = {};
    let matchedPathname = "/";
    let matches = [];
    for (let i = 0; i < routesMeta.length; ++i) {
      let meta = routesMeta[i];
      let end = i === routesMeta.length - 1;
      let remainingPathname = matchedPathname === "/" ? pathname : pathname.slice(matchedPathname.length) || "/";
      let pattern = {
        path: meta.relativePath,
        caseSensitive: meta.caseSensitive,
        end
      };
      let match = (
        // Use precomputed matcher if it exists
        meta.matcher && meta.compiledParams ? matchPathImpl(
          pattern,
          remainingPathname,
          meta.matcher,
          meta.compiledParams
        ) : matchPath(pattern, remainingPathname)
      );
      let route = meta.route;
      if (!match && end && allowPartial && !routesMeta[routesMeta.length - 1].route.index) {
        match = matchPath(
          {
            path: meta.relativePath,
            caseSensitive: meta.caseSensitive,
            end: false
          },
          remainingPathname
        );
      }
      if (!match) {
        return null;
      }
      Object.assign(matchedParams, match.params);
      matches.push({
        // TODO: Can this as be avoided?
        params: matchedParams,
        pathname: joinPaths([matchedPathname, match.pathname]),
        pathnameBase: normalizePathname(
          joinPaths([matchedPathname, match.pathnameBase])
        ),
        route
      });
      if (match.pathnameBase !== "/") {
        matchedPathname = joinPaths([matchedPathname, match.pathnameBase]);
      }
    }
    return matches;
  }
  function matchPath(pattern, pathname) {
    if (typeof pattern === "string") {
      pattern = { path: pattern, caseSensitive: false, end: true };
    }
    let [matcher, compiledParams] = compilePath(
      pattern.path,
      pattern.caseSensitive,
      pattern.end
    );
    return matchPathImpl(pattern, pathname, matcher, compiledParams);
  }
  function matchPathImpl(pattern, pathname, matcher, compiledParams) {
    let match = pathname.match(matcher);
    if (!match) return null;
    let matchedPathname = match[0];
    let pathnameBase = removeTrailingSlash(matchedPathname, 1);
    let captureGroups = match.slice(1);
    let params = compiledParams.reduce(
      (memo2, { paramName, isOptional }, index) => {
        if (paramName === "*") {
          let splatValue = captureGroups[index] || "";
          pathnameBase = removeTrailingSlash(
            matchedPathname.slice(0, matchedPathname.length - splatValue.length),
            1
          );
        }
        const value = captureGroups[index];
        if (isOptional && !value) {
          memo2[paramName] = void 0;
        } else {
          memo2[paramName] = (value || "").replace(/%2F/g, "/");
        }
        return memo2;
      },
      {}
    );
    return {
      params,
      pathname: matchedPathname,
      pathnameBase,
      pattern
    };
  }
  function compilePath(path, caseSensitive = false, end = true) {
    warning(
      path === "*" || !path.endsWith("*") || path.endsWith("/*"),
      `Route path "${path}" will be treated as if it were "${path.replace(/\*$/, "/*")}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${path.replace(/\*$/, "/*")}".`
    );
    let params = [];
    let regexpSource = "^" + path.replace(/\/*\*?$/, "").replace(/^\/*/, "/").replace(/[\\.*+^${}|()[\]]/g, "\\$&").replace(
      /\/:([\w-]+)(\?)?/g,
      (match, paramName, isOptional, index, str) => {
        params.push({ paramName, isOptional: isOptional != null });
        if (isOptional) {
          let nextChar = str.charAt(index + match.length);
          if (nextChar && nextChar !== "/") {
            return "/([^\\/]*)";
          }
          return "(?:/([^\\/]*))?";
        }
        return "/([^\\/]+)";
      }
    ).replace(/\/([\w-]+)\?(\/|$)/g, "(/$1)?$2");
    if (path.endsWith("*")) {
      params.push({ paramName: "*" });
      regexpSource += path === "*" || path === "/*" ? "(.*)$" : "(?:\\/(.+)|\\/*)$";
    } else if (end) {
      regexpSource += "\\/*$";
    } else if (path !== "" && path !== "/") {
      regexpSource += "(?:(?=\\/|$))";
    } else ;
    let matcher = new RegExp(regexpSource, caseSensitive ? void 0 : "i");
    return [matcher, params];
  }
  function decodePath(value) {
    try {
      return value.split("/").map((v) => decodeURIComponent(v).replace(/\//g, "%2F")).join("/");
    } catch (error) {
      warning(
        false,
        `The URL path "${value}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${error}).`
      );
      return value;
    }
  }
  function stripBasename(pathname, basename) {
    if (basename === "/") return pathname;
    if (!pathname.toLowerCase().startsWith(basename.toLowerCase())) {
      return null;
    }
    let startIndex = basename.endsWith("/") ? basename.length - 1 : basename.length;
    let nextChar = pathname.charAt(startIndex);
    if (nextChar && nextChar !== "/") {
      return null;
    }
    return pathname.slice(startIndex) || "/";
  }
  function resolvePath(to, fromPathname = "/") {
    let {
      pathname: toPathname,
      search = "",
      hash = ""
    } = typeof to === "string" ? parsePath(to) : to;
    let pathname;
    if (toPathname) {
      toPathname = removeDoubleSlashes(toPathname);
      if (toPathname.startsWith("/") || toPathname.startsWith("\\")) {
        pathname = resolvePathname(toPathname.substring(1), "/");
      } else {
        pathname = resolvePathname(toPathname, fromPathname);
      }
    } else {
      pathname = fromPathname;
    }
    return {
      pathname,
      search: normalizeSearch(search),
      hash: normalizeHash(hash)
    };
  }
  function resolvePathname(relativePath, fromPathname) {
    let segments = removeTrailingSlash(fromPathname).split("/");
    let relativeSegments = relativePath.split("/");
    relativeSegments.forEach((segment) => {
      if (segment === "..") {
        if (segments.length > 1) segments.pop();
      } else if (segment !== ".") {
        segments.push(segment);
      }
    });
    return segments.length > 1 ? segments.join("/") : "/";
  }
  function getInvalidPathError(char, field, dest, path) {
    return `Cannot include a '${char}' character in a manually specified \`to.${field}\` field [${JSON.stringify(
      path
    )}].  Please separate it out to the \`to.${dest}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`;
  }
  function getPathContributingMatches(matches) {
    return matches.filter(
      (match, index) => index === 0 || match.route.path && match.route.path.length > 0
    );
  }
  function getResolveToMatches(matches) {
    let pathMatches = getPathContributingMatches(matches);
    return pathMatches.map(
      (match, idx) => idx === pathMatches.length - 1 ? match.pathname : match.pathnameBase
    );
  }
  function resolveTo(toArg, routePathnames, locationPathname, isPathRelative = false) {
    let to;
    if (typeof toArg === "string") {
      to = parsePath(toArg);
    } else {
      to = { ...toArg };
      invariant(
        !to.pathname || !to.pathname.includes("?"),
        getInvalidPathError("?", "pathname", "search", to)
      );
      invariant(
        !to.pathname || !to.pathname.includes("#"),
        getInvalidPathError("#", "pathname", "hash", to)
      );
      invariant(
        !to.search || !to.search.includes("#"),
        getInvalidPathError("#", "search", "hash", to)
      );
    }
    let isEmptyPath = toArg === "" || to.pathname === "";
    let toPathname = isEmptyPath ? "/" : to.pathname;
    let from;
    if (toPathname == null) {
      from = locationPathname;
    } else {
      let routePathnameIndex = routePathnames.length - 1;
      if (!isPathRelative && toPathname.startsWith("..")) {
        let toSegments = toPathname.split("/");
        while (toSegments[0] === "..") {
          toSegments.shift();
          routePathnameIndex -= 1;
        }
        to.pathname = toSegments.join("/");
      }
      from = routePathnameIndex >= 0 ? routePathnames[routePathnameIndex] : "/";
    }
    let path = resolvePath(to, from);
    let hasExplicitTrailingSlash = toPathname && toPathname !== "/" && toPathname.endsWith("/");
    let hasCurrentTrailingSlash = (isEmptyPath || toPathname === ".") && locationPathname.endsWith("/");
    if (!path.pathname.endsWith("/") && (hasExplicitTrailingSlash || hasCurrentTrailingSlash)) {
      path.pathname += "/";
    }
    return path;
  }
  var removeDoubleSlashes = (path) => path.replace(/[\\/]{2,}/g, "/");
  var joinPaths = (paths) => removeDoubleSlashes(paths.join("/"));
  function removeTrailingSlash(path, minLength = 0) {
    let end = path.length;
    while (end > minLength && path.charCodeAt(end - 1) === 47) {
      end--;
    }
    return end === path.length ? path : path.slice(0, end);
  }
  var normalizePathname = (pathname) => removeTrailingSlash(pathname).replace(/^\/*/, "/");
  var normalizeSearch = (search) => !search || search === "?" ? "" : search.startsWith("?") ? search : "?" + search;
  var normalizeHash = (hash) => !hash || hash === "#" ? "" : hash.startsWith("#") ? hash : "#" + hash;
  var ErrorResponseImpl = class {
    constructor(status, statusText, data2, internal = false) {
      this.status = status;
      this.statusText = statusText || "";
      this.internal = internal;
      if (data2 instanceof Error) {
        this.data = data2.toString();
        this.error = data2;
      } else {
        this.data = data2;
      }
    }
  };
  function isRouteErrorResponse(error) {
    return error != null && typeof error.status === "number" && typeof error.statusText === "string" && typeof error.internal === "boolean" && "data" in error;
  }
  function getRoutePattern(matches) {
    let parts = matches.map((m) => m.route.path).filter(Boolean);
    return joinPaths(parts) || "/";
  }
  var isBrowser = typeof window !== "undefined" && typeof window.document !== "undefined" && typeof window.document.createElement !== "undefined";
  function parseToInfo(_to, basename) {
    let to = _to;
    if (typeof to !== "string" || !ABSOLUTE_URL_REGEX.test(to)) {
      return {
        absoluteURL: void 0,
        isExternal: false,
        to
      };
    }
    let absoluteURL = to;
    let isExternal = false;
    if (isBrowser) {
      try {
        let currentUrl = new URL(window.location.href);
        let targetUrl = PROTOCOL_RELATIVE_URL_REGEX.test(to) ? new URL(normalizeProtocolRelativeUrl(to, currentUrl.protocol)) : new URL(to);
        let path = stripBasename(targetUrl.pathname, basename);
        if (targetUrl.origin === currentUrl.origin && path != null) {
          to = path + targetUrl.search + targetUrl.hash;
        } else {
          isExternal = true;
        }
      } catch (e) {
        warning(
          false,
          `<Link to="${to}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`
        );
      }
    }
    return {
      absoluteURL,
      isExternal,
      to
    };
  }
  Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
  var DEFAULT_NAVIGATION_URL = new URL("http://localhost");
  function getNavigatorCurrentUrl(navigator2) {
    if (navigator2.createURL) {
      return navigator2.createURL("/");
    }
    try {
      return new URL(navigator2.createHref("/"), DEFAULT_NAVIGATION_URL);
    } catch {
      return DEFAULT_NAVIGATION_URL;
    }
  }
  function isSameOrigin(a, b) {
    return a.origin === b.origin && (a.origin !== "null" || a.protocol === b.protocol && a.host === b.host);
  }
  function isExplicitUrl(destination, target) {
    if (destination.startsWith("//")) {
      return true;
    }
    let protocol = target.protocol.toLowerCase();
    if (!destination.toLowerCase().startsWith(protocol)) {
      return false;
    }
    return target.host === "" || destination.slice(protocol.length).startsWith("//");
  }
  function validateNavigationTarget(original, resolved, currentUrl, externalPolicy) {
    let originalUrl = null;
    try {
      originalUrl = original == null ? null : new URL(original, currentUrl);
    } catch {
    }
    let resolvedUrl = new URL(resolved, currentUrl);
    let originalIsExternal = originalUrl != null && !isSameOrigin(originalUrl, currentUrl);
    let resolvedIsExternal = !isSameOrigin(resolvedUrl, currentUrl);
    if (externalPolicy === "reject") {
      if (originalIsExternal || resolvedIsExternal) {
        throw new Error("External navigation is not allowed");
      }
    } else if (resolvedIsExternal) {
      if (originalUrl == null || !isExplicitUrl(original, originalUrl) || !isSameOrigin(originalUrl, resolvedUrl)) {
        throw new Error("External navigation is not allowed");
      }
    }
  }
  var validMutationMethodsArr = [
    "POST",
    "PUT",
    "PATCH",
    "DELETE"
  ];
  new Set(
    validMutationMethodsArr
  );
  var validRequestMethodsArr = [
    "GET",
    ...validMutationMethodsArr
  ];
  new Set(validRequestMethodsArr);
  var invalidProtocols = [
    "about:",
    "blob:",
    "chrome:",
    "chrome-untrusted:",
    "content:",
    "data:",
    "devtools:",
    "file:",
    "filesystem:",
    // eslint-disable-next-line no-script-url
    "javascript:"
  ];
  function hasInvalidProtocol(location) {
    try {
      return invalidProtocols.includes(new URL(location).protocol);
    } catch {
      return false;
    }
  }
  var DataRouterContext = React3__namespace.createContext(null);
  DataRouterContext.displayName = "DataRouter";
  var DataRouterStateContext = React3__namespace.createContext(null);
  DataRouterStateContext.displayName = "DataRouterState";
  var RSCRouterContext = React3__namespace.createContext(false);
  function useIsRSCRouterContext() {
    return React3__namespace.useContext(RSCRouterContext);
  }
  var ViewTransitionContext = React3__namespace.createContext({
    isTransitioning: false
  });
  ViewTransitionContext.displayName = "ViewTransition";
  var FetchersContext = React3__namespace.createContext(
    /* @__PURE__ */ new Map()
  );
  FetchersContext.displayName = "Fetchers";
  var AwaitContext = React3__namespace.createContext(null);
  AwaitContext.displayName = "Await";
  var NavigationContext = React3__namespace.createContext(
    null
  );
  NavigationContext.displayName = "Navigation";
  var LocationContext = React3__namespace.createContext(
    null
  );
  LocationContext.displayName = "Location";
  var RouteContext = React3__namespace.createContext({
    outlet: null,
    matches: [],
    isDataRoute: false
  });
  RouteContext.displayName = "Route";
  var RouteErrorContext = React3__namespace.createContext(null);
  RouteErrorContext.displayName = "RouteError";
  var ERROR_DIGEST_BASE = "REACT_ROUTER_ERROR";
  var ERROR_DIGEST_REDIRECT = "REDIRECT";
  var ERROR_DIGEST_ROUTE_ERROR_RESPONSE = "ROUTE_ERROR_RESPONSE";
  function decodeRedirectErrorDigest(digest) {
    if (digest.startsWith(`${ERROR_DIGEST_BASE}:${ERROR_DIGEST_REDIRECT}:{`)) {
      try {
        let parsed = JSON.parse(digest.slice(28));
        if (typeof parsed === "object" && parsed && typeof parsed.status === "number" && typeof parsed.statusText === "string" && typeof parsed.location === "string" && typeof parsed.reloadDocument === "boolean" && typeof parsed.replace === "boolean") {
          return parsed;
        }
      } catch {
      }
    }
  }
  function decodeRouteErrorResponseDigest(digest) {
    if (digest.startsWith(
      `${ERROR_DIGEST_BASE}:${ERROR_DIGEST_ROUTE_ERROR_RESPONSE}:{`
    )) {
      try {
        let parsed = JSON.parse(digest.slice(40));
        if (typeof parsed === "object" && parsed && typeof parsed.status === "number" && typeof parsed.statusText === "string") {
          return new ErrorResponseImpl(
            parsed.status,
            parsed.statusText,
            parsed.data
          );
        }
      } catch {
      }
    }
  }
  function useHref(to, { relative } = {}) {
    invariant(
      useInRouterContext(),
      // TODO: This error is probably because they somehow have 2 versions of the
      // router loaded. We can help them understand how to avoid that.
      `useHref() may be used only in the context of a <Router> component.`
    );
    let { basename, navigator: navigator2 } = React3__namespace.useContext(NavigationContext);
    let { hash, pathname, search } = useResolvedPath(to, { relative });
    let joinedPathname = pathname;
    if (basename !== "/") {
      joinedPathname = pathname === "/" ? basename : joinPaths([basename, pathname]);
    }
    return navigator2.createHref({ pathname: joinedPathname, search, hash });
  }
  function useInRouterContext() {
    return React3__namespace.useContext(LocationContext) != null;
  }
  function useLocation() {
    invariant(
      useInRouterContext(),
      // TODO: This error is probably because they somehow have 2 versions of the
      // router loaded. We can help them understand how to avoid that.
      `useLocation() may be used only in the context of a <Router> component.`
    );
    return React3__namespace.useContext(LocationContext).location;
  }
  var navigateEffectWarning = `You should call navigate() in a React.useEffect(), not when your component is first rendered.`;
  function useIsomorphicLayoutEffect(cb) {
    let isStatic = React3__namespace.useContext(NavigationContext).static;
    if (!isStatic) {
      React3__namespace.useLayoutEffect(cb);
    }
  }
  function useNavigate() {
    let { isDataRoute } = React3__namespace.useContext(RouteContext);
    return isDataRoute ? useNavigateStable() : useNavigateUnstable();
  }
  function useNavigateUnstable() {
    invariant(
      useInRouterContext(),
      // TODO: This error is probably because they somehow have 2 versions of the
      // router loaded. We can help them understand how to avoid that.
      `useNavigate() may be used only in the context of a <Router> component.`
    );
    let dataRouterContext = React3__namespace.useContext(DataRouterContext);
    let { basename, navigator: navigator2 } = React3__namespace.useContext(NavigationContext);
    let { matches } = React3__namespace.useContext(RouteContext);
    let { pathname: locationPathname } = useLocation();
    let routePathnamesJson = JSON.stringify(getResolveToMatches(matches));
    let activeRef = React3__namespace.useRef(false);
    useIsomorphicLayoutEffect(() => {
      activeRef.current = true;
    });
    let navigate = React3__namespace.useCallback(
      (to, options = {}) => {
        warning(activeRef.current, navigateEffectWarning);
        if (!activeRef.current) return;
        if (typeof to === "number") {
          navigator2.go(to);
          return;
        }
        let path = resolveTo(
          to,
          JSON.parse(routePathnamesJson),
          locationPathname,
          options.relative === "path"
        );
        if (dataRouterContext == null && basename !== "/") {
          path.pathname = path.pathname === "/" ? basename : joinPaths([basename, path.pathname]);
        }
        validateNavigationTarget(
          typeof to === "string" ? to : createPath(to),
          navigator2.createHref(path),
          getNavigatorCurrentUrl(navigator2),
          "reject"
        );
        (!!options.replace ? navigator2.replace : navigator2.push)(
          path,
          options.state,
          options
        );
      },
      [
        basename,
        navigator2,
        routePathnamesJson,
        locationPathname,
        dataRouterContext
      ]
    );
    return navigate;
  }
  React3__namespace.createContext(null);
  function useParams() {
    let { matches } = React3__namespace.useContext(RouteContext);
    let routeMatch = matches[matches.length - 1];
    return (routeMatch == null ? void 0 : routeMatch.params) ?? {};
  }
  function useResolvedPath(to, { relative } = {}) {
    let { matches } = React3__namespace.useContext(RouteContext);
    let { pathname: locationPathname } = useLocation();
    let routePathnamesJson = JSON.stringify(getResolveToMatches(matches));
    return React3__namespace.useMemo(
      () => resolveTo(
        to,
        JSON.parse(routePathnamesJson),
        locationPathname,
        relative === "path"
      ),
      [to, routePathnamesJson, locationPathname, relative]
    );
  }
  function useRoutes(routes, locationArg) {
    return useRoutesImpl(routes, locationArg);
  }
  function useRoutesImpl(routes, locationArg, dataRouterOpts) {
    var _a;
    invariant(
      useInRouterContext(),
      // TODO: This error is probably because they somehow have 2 versions of the
      // router loaded. We can help them understand how to avoid that.
      `useRoutes() may be used only in the context of a <Router> component.`
    );
    let { navigator: navigator2 } = React3__namespace.useContext(NavigationContext);
    let { matches: parentMatches } = React3__namespace.useContext(RouteContext);
    let routeMatch = parentMatches[parentMatches.length - 1];
    let parentParams = routeMatch ? routeMatch.params : {};
    let parentPathname = routeMatch ? routeMatch.pathname : "/";
    let parentPathnameBase = routeMatch ? routeMatch.pathnameBase : "/";
    let parentRoute = routeMatch && routeMatch.route;
    {
      let parentPath = parentRoute && parentRoute.path || "";
      warningOnce(
        parentPathname,
        !parentRoute || parentPath.endsWith("*") || parentPath.endsWith("*?"),
        `You rendered descendant <Routes> (or called \`useRoutes()\`) at "${parentPathname}" (under <Route path="${parentPath}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${parentPath}"> to <Route path="${parentPath === "/" ? "*" : `${parentPath}/*`}">.`
      );
    }
    let locationFromContext = useLocation();
    let location;
    if (locationArg) {
      let parsedLocationArg = typeof locationArg === "string" ? parsePath(locationArg) : locationArg;
      invariant(
        parentPathnameBase === "/" || ((_a = parsedLocationArg.pathname) == null ? void 0 : _a.startsWith(parentPathnameBase)),
        `When overriding the location using \`<Routes location>\` or \`useRoutes(routes, location)\`, the location pathname must begin with the portion of the URL pathname that was matched by all parent routes. The current pathname base is "${parentPathnameBase}" but pathname "${parsedLocationArg.pathname}" was given in the \`location\` prop.`
      );
      location = parsedLocationArg;
    } else {
      location = locationFromContext;
    }
    let pathname = location.pathname || "/";
    let remainingPathname = pathname;
    if (parentPathnameBase !== "/") {
      let parentSegments = parentPathnameBase.replace(/^\//, "").split("/");
      let segments = pathname.replace(/^\//, "").split("/");
      remainingPathname = "/" + segments.slice(parentSegments.length).join("/");
    }
    let matches = dataRouterOpts && dataRouterOpts.state.matches.length ? (
      // If we're in a data router, use the matches we've already identified but ensure
      // we have the latest route instances from the manifest in case elements have changed
      dataRouterOpts.state.matches.map(
        (m) => Object.assign(m, {
          route: dataRouterOpts.manifest[m.route.id] || m.route
        })
      )
    ) : matchRoutes(routes, { pathname: remainingPathname });
    {
      warning(
        parentRoute || matches != null,
        `No routes matched location "${location.pathname}${location.search}${location.hash}" `
      );
      warning(
        matches == null || matches[matches.length - 1].route.element !== void 0 || matches[matches.length - 1].route.Component !== void 0 || matches[matches.length - 1].route.lazy !== void 0,
        `Matched leaf route at location "${location.pathname}${location.search}${location.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`
      );
    }
    let renderedMatches = _renderMatches(
      matches && matches.map(
        (match) => Object.assign({}, match, {
          params: Object.assign({}, parentParams, match.params),
          pathname: joinPaths([
            parentPathnameBase,
            // Re-encode pathnames that were decoded inside matchRoutes.
            // Pre-encode `%`, `?` and `#` ahead of `encodeLocation` because it uses
            // `new URL()` internally and we need to prevent it from treating
            // them as separators
            navigator2.encodeLocation ? navigator2.encodeLocation(
              match.pathname.replace(/%/g, "%25").replace(/\?/g, "%3F").replace(/#/g, "%23")
            ).pathname : match.pathname
          ]),
          pathnameBase: match.pathnameBase === "/" ? parentPathnameBase : joinPaths([
            parentPathnameBase,
            // Re-encode pathnames that were decoded inside matchRoutes
            // Pre-encode `%`, `?` and `#` ahead of `encodeLocation` because it uses
            // `new URL()` internally and we need to prevent it from treating
            // them as separators
            navigator2.encodeLocation ? navigator2.encodeLocation(
              match.pathnameBase.replace(/%/g, "%25").replace(/\?/g, "%3F").replace(/#/g, "%23")
            ).pathname : match.pathnameBase
          ])
        })
      ),
      parentMatches,
      dataRouterOpts
    );
    if (locationArg && renderedMatches) {
      return /* @__PURE__ */ React3__namespace.createElement(
        LocationContext.Provider,
        {
          value: {
            location: {
              pathname: "/",
              search: "",
              hash: "",
              state: null,
              key: "default",
              mask: void 0,
              ...location
            },
            navigationType: "POP"
            /* Pop */
          }
        },
        renderedMatches
      );
    }
    return renderedMatches;
  }
  function DefaultErrorComponent() {
    let error = useRouteError();
    let message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : JSON.stringify(error);
    let stack = error instanceof Error ? error.stack : null;
    let lightgrey = "rgba(200,200,200, 0.5)";
    let preStyles = { padding: "0.5rem", backgroundColor: lightgrey };
    let codeStyles = { padding: "2px 4px", backgroundColor: lightgrey };
    let devInfo = null;
    {
      console.error(
        "Error handled by React Router default ErrorBoundary:",
        error
      );
      devInfo = /* @__PURE__ */ React3__namespace.createElement(React3__namespace.Fragment, null, /* @__PURE__ */ React3__namespace.createElement("p", null, "💿 Hey developer 👋"), /* @__PURE__ */ React3__namespace.createElement("p", null, "You can provide a way better UX than this when your app throws errors by providing your own ", /* @__PURE__ */ React3__namespace.createElement("code", { style: codeStyles }, "ErrorBoundary"), " or", " ", /* @__PURE__ */ React3__namespace.createElement("code", { style: codeStyles }, "errorElement"), " prop on your route."));
    }
    return /* @__PURE__ */ React3__namespace.createElement(React3__namespace.Fragment, null, /* @__PURE__ */ React3__namespace.createElement("h2", null, "Unexpected Application Error!"), /* @__PURE__ */ React3__namespace.createElement("h3", { style: { fontStyle: "italic" } }, message), stack ? /* @__PURE__ */ React3__namespace.createElement("pre", { style: preStyles }, stack) : null, devInfo);
  }
  var defaultErrorElement = /* @__PURE__ */ React3__namespace.createElement(DefaultErrorComponent, null);
  var RenderErrorBoundary = class extends React3__namespace.Component {
    constructor(props) {
      super(props);
      this.state = {
        location: props.location,
        revalidation: props.revalidation,
        error: props.error
      };
    }
    static getDerivedStateFromError(error) {
      return { error };
    }
    static getDerivedStateFromProps(props, state) {
      if (state.location !== props.location || state.revalidation !== "idle" && props.revalidation === "idle") {
        return {
          error: props.error,
          location: props.location,
          revalidation: props.revalidation
        };
      }
      return {
        error: props.error !== void 0 ? props.error : state.error,
        location: state.location,
        revalidation: props.revalidation || state.revalidation
      };
    }
    componentDidCatch(error, errorInfo) {
      if (this.props.onError) {
        this.props.onError(error, errorInfo);
      } else {
        console.error(
          "React Router caught the following error during render",
          error
        );
      }
    }
    render() {
      let error = this.state.error;
      if (this.context && typeof error === "object" && error && "digest" in error && typeof error.digest === "string") {
        const decoded = decodeRouteErrorResponseDigest(error.digest);
        if (decoded) error = decoded;
      }
      let result = error !== void 0 ? /* @__PURE__ */ React3__namespace.createElement(RouteContext.Provider, { value: this.props.routeContext }, /* @__PURE__ */ React3__namespace.createElement(
        RouteErrorContext.Provider,
        {
          value: error,
          children: this.props.component
        }
      )) : this.props.children;
      if (this.context) {
        return /* @__PURE__ */ React3__namespace.createElement(RSCErrorHandler, { error }, result);
      }
      return result;
    }
  };
  RenderErrorBoundary.contextType = RSCRouterContext;
  var errorRedirectHandledMap = /* @__PURE__ */ new WeakMap();
  function RSCErrorHandler({
    children,
    error
  }) {
    let { basename, navigator: navigator2 } = React3__namespace.useContext(NavigationContext);
    if (typeof error === "object" && error && "digest" in error && typeof error.digest === "string") {
      let redirect2 = decodeRedirectErrorDigest(error.digest);
      if (redirect2) {
        let existingRedirect = errorRedirectHandledMap.get(error);
        if (existingRedirect) throw existingRedirect;
        let parsed = parseToInfo(redirect2.location, basename);
        let target = parsed.absoluteURL || parsed.to;
        validateNavigationTarget(
          redirect2.location,
          target,
          getNavigatorCurrentUrl(navigator2),
          "allow-explicit"
        );
        if (hasInvalidProtocol(target)) {
          throw new Error("Invalid redirect location");
        }
        if (isBrowser && !errorRedirectHandledMap.get(error)) {
          if (parsed.isExternal || redirect2.reloadDocument) {
            window.location.href = target;
          } else {
            const redirectPromise = Promise.resolve().then(
              () => window.__reactRouterDataRouter.navigate(parsed.to, {
                replace: redirect2.replace
              })
            );
            errorRedirectHandledMap.set(error, redirectPromise);
            throw redirectPromise;
          }
        }
        return /* @__PURE__ */ React3__namespace.createElement("meta", { httpEquiv: "refresh", content: `0;url=${target}` });
      }
    }
    return children;
  }
  function RenderedRoute({ routeContext, match, children }) {
    let dataRouterContext = React3__namespace.useContext(DataRouterContext);
    if (dataRouterContext && dataRouterContext.static && dataRouterContext.staticContext && (match.route.errorElement || match.route.ErrorBoundary)) {
      dataRouterContext.staticContext._deepestRenderedBoundaryId = match.route.id;
    }
    return /* @__PURE__ */ React3__namespace.createElement(RouteContext.Provider, { value: routeContext }, children);
  }
  function _renderMatches(matches, parentMatches = [], dataRouterOpts) {
    let dataRouterState = dataRouterOpts == null ? void 0 : dataRouterOpts.state;
    if (matches == null) {
      if (!dataRouterState) {
        return null;
      }
      if (dataRouterState.errors) {
        matches = dataRouterState.matches;
      } else if (parentMatches.length === 0 && !dataRouterState.initialized && dataRouterState.matches.length > 0) {
        matches = dataRouterState.matches;
      } else {
        return null;
      }
    }
    let renderedMatches = matches;
    let errors = dataRouterState == null ? void 0 : dataRouterState.errors;
    if (errors != null) {
      let errorIndex = renderedMatches.findIndex(
        (m) => m.route.id && (errors == null ? void 0 : errors[m.route.id]) !== void 0
      );
      invariant(
        errorIndex >= 0,
        `Could not find a matching route for errors on route IDs: ${Object.keys(
          errors
        ).join(",")}`
      );
      renderedMatches = renderedMatches.slice(
        0,
        Math.min(renderedMatches.length, errorIndex + 1)
      );
    }
    let renderFallback = false;
    let fallbackIndex = -1;
    if (dataRouterOpts && dataRouterState) {
      renderFallback = dataRouterState.renderFallback;
      for (let i = 0; i < renderedMatches.length; i++) {
        let match = renderedMatches[i];
        if (match.route.HydrateFallback || match.route.hydrateFallbackElement) {
          fallbackIndex = i;
        }
        if (match.route.id) {
          let { loaderData, errors: errors2 } = dataRouterState;
          let needsToRunLoader = match.route.loader && !loaderData.hasOwnProperty(match.route.id) && (!errors2 || errors2[match.route.id] === void 0);
          if (match.route.lazy || needsToRunLoader) {
            if (dataRouterOpts.isStatic) {
              renderFallback = true;
            }
            if (fallbackIndex >= 0) {
              renderedMatches = renderedMatches.slice(0, fallbackIndex + 1);
            } else {
              renderedMatches = [renderedMatches[0]];
            }
            break;
          }
        }
      }
    }
    let onErrorHandler = dataRouterOpts == null ? void 0 : dataRouterOpts.onError;
    let onError = dataRouterState && onErrorHandler ? (error, errorInfo) => {
      var _a, _b;
      onErrorHandler(error, {
        location: dataRouterState.location,
        params: ((_b = (_a = dataRouterState.matches) == null ? void 0 : _a[0]) == null ? void 0 : _b.params) ?? {},
        pattern: getRoutePattern(dataRouterState.matches),
        errorInfo
      });
    } : void 0;
    return renderedMatches.reduceRight(
      (outlet, match, index) => {
        let error;
        let shouldRenderHydrateFallback = false;
        let errorElement = null;
        let hydrateFallbackElement = null;
        if (dataRouterState) {
          error = errors && match.route.id ? errors[match.route.id] : void 0;
          errorElement = match.route.errorElement || defaultErrorElement;
          if (renderFallback) {
            if (fallbackIndex < 0 && index === 0) {
              warningOnce(
                "route-fallback",
                false,
                "No `HydrateFallback` element provided to render during initial hydration"
              );
              shouldRenderHydrateFallback = true;
              hydrateFallbackElement = null;
            } else if (fallbackIndex === index) {
              shouldRenderHydrateFallback = true;
              hydrateFallbackElement = match.route.hydrateFallbackElement || null;
            }
          }
        }
        let matches2 = parentMatches.concat(renderedMatches.slice(0, index + 1));
        let getChildren = () => {
          let children;
          if (error) {
            children = errorElement;
          } else if (shouldRenderHydrateFallback) {
            children = hydrateFallbackElement;
          } else if (match.route.Component) {
            children = /* @__PURE__ */ React3__namespace.createElement(match.route.Component, null);
          } else if (match.route.element) {
            children = match.route.element;
          } else {
            children = outlet;
          }
          return /* @__PURE__ */ React3__namespace.createElement(
            RenderedRoute,
            {
              match,
              routeContext: {
                outlet,
                matches: matches2,
                isDataRoute: dataRouterState != null
              },
              children
            }
          );
        };
        return dataRouterState && (match.route.ErrorBoundary || match.route.errorElement || index === 0) ? /* @__PURE__ */ React3__namespace.createElement(
          RenderErrorBoundary,
          {
            location: dataRouterState.location,
            revalidation: dataRouterState.revalidation,
            component: errorElement,
            error,
            children: getChildren(),
            routeContext: { outlet: null, matches: matches2, isDataRoute: true },
            onError
          }
        ) : getChildren();
      },
      null
    );
  }
  function getDataRouterConsoleError(hookName) {
    return `${hookName} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`;
  }
  function useDataRouterContext(hookName) {
    let ctx = React3__namespace.useContext(DataRouterContext);
    invariant(ctx, getDataRouterConsoleError(hookName));
    return ctx;
  }
  function useDataRouterState(hookName) {
    let state = React3__namespace.useContext(DataRouterStateContext);
    invariant(state, getDataRouterConsoleError(hookName));
    return state;
  }
  function useRouteContext(hookName) {
    let route = React3__namespace.useContext(RouteContext);
    invariant(route, getDataRouterConsoleError(hookName));
    return route;
  }
  function useCurrentRouteId(hookName) {
    let route = useRouteContext(hookName);
    let thisRoute = route.matches[route.matches.length - 1];
    invariant(
      thisRoute.route.id,
      `${hookName} can only be used on routes that contain a unique "id"`
    );
    return thisRoute.route.id;
  }
  function useRouteId() {
    return useCurrentRouteId(
      "useRouteId"
      /* UseRouteId */
    );
  }
  function useRouteError() {
    var _a;
    let error = React3__namespace.useContext(RouteErrorContext);
    let state = useDataRouterState(
      "useRouteError"
      /* UseRouteError */
    );
    let routeId = useCurrentRouteId(
      "useRouteError"
      /* UseRouteError */
    );
    if (error !== void 0) {
      return error;
    }
    return (_a = state.errors) == null ? void 0 : _a[routeId];
  }
  function useNavigateStable() {
    let { router } = useDataRouterContext(
      "useNavigate"
      /* UseNavigateStable */
    );
    let id = useCurrentRouteId(
      "useNavigate"
      /* UseNavigateStable */
    );
    let activeRef = React3__namespace.useRef(false);
    useIsomorphicLayoutEffect(() => {
      activeRef.current = true;
    });
    let navigate = React3__namespace.useCallback(
      async (to, options = {}) => {
        warning(activeRef.current, navigateEffectWarning);
        if (!activeRef.current) return;
        if (typeof to === "number") {
          await router.navigate(to);
        } else {
          await router.navigate(to, { fromRouteId: id, ...options });
        }
      },
      [router, id]
    );
    return navigate;
  }
  var alreadyWarned = {};
  function warningOnce(key, cond, message) {
    if (!cond && !alreadyWarned[key]) {
      alreadyWarned[key] = true;
      warning(false, message);
    }
  }
  React3__namespace.memo(DataRoutes2);
  function DataRoutes2({
    routes,
    manifest,
    future,
    state,
    isStatic,
    onError
  }) {
    return useRoutesImpl(routes, void 0, {
      manifest,
      state,
      isStatic,
      onError
    });
  }
  function Navigate({
    to,
    replace: replace2,
    state,
    relative
  }) {
    invariant(
      useInRouterContext(),
      // TODO: This error is probably because they somehow have 2 versions of
      // the router loaded. We can help them understand how to avoid that.
      `<Navigate> may be used only in the context of a <Router> component.`
    );
    let { static: isStatic, navigator: navigator2 } = React3__namespace.useContext(NavigationContext);
    warning(
      !isStatic,
      `<Navigate> must not be used on the initial render in a <StaticRouter>. This is a no-op, but you should modify your code so the <Navigate> is only ever rendered in response to some user interaction or state change.`
    );
    let { matches } = React3__namespace.useContext(RouteContext);
    let { pathname: locationPathname } = useLocation();
    let navigate = useNavigate();
    let path = resolveTo(
      to,
      getResolveToMatches(matches),
      locationPathname,
      relative === "path"
    );
    validateNavigationTarget(
      typeof to === "string" ? to : createPath(to),
      navigator2.createHref(path),
      getNavigatorCurrentUrl(navigator2),
      "reject"
    );
    let jsonPath = JSON.stringify(path);
    React3__namespace.useEffect(() => {
      navigate(JSON.parse(jsonPath), { replace: replace2, state, relative });
    }, [navigate, jsonPath, relative, replace2, state]);
    return null;
  }
  function Route(props) {
    invariant(
      false,
      `A <Route> is only ever to be used as the child of <Routes> element, never rendered directly. Please wrap your <Route> in a <Routes>.`
    );
  }
  function Router({
    basename: basenameProp = "/",
    children = null,
    location: locationProp,
    navigationType = "POP",
    navigator: navigator2,
    static: staticProp = false,
    useTransitions
  }) {
    invariant(
      !useInRouterContext(),
      `You cannot render a <Router> inside another <Router>. You should never have more than one in your app.`
    );
    let basename = basenameProp.replace(/^\/*/, "/");
    let navigationContext = React3__namespace.useMemo(
      () => ({
        basename,
        navigator: navigator2,
        static: staticProp,
        useTransitions,
        future: {}
      }),
      [basename, navigator2, staticProp, useTransitions]
    );
    if (typeof locationProp === "string") {
      locationProp = parsePath(locationProp);
    }
    let {
      pathname = "/",
      search = "",
      hash = "",
      state = null,
      key = "default",
      mask
    } = locationProp;
    let locationContext = React3__namespace.useMemo(() => {
      let trailingPathname = stripBasename(pathname, basename);
      if (trailingPathname == null) {
        return null;
      }
      return {
        location: {
          pathname: trailingPathname,
          search,
          hash,
          state,
          key,
          mask
        },
        navigationType
      };
    }, [basename, pathname, search, hash, state, key, navigationType, mask]);
    warning(
      locationContext != null,
      `<Router basename="${basename}"> is not able to match the URL "${pathname}${search}${hash}" because it does not start with the basename, so the <Router> won't render anything.`
    );
    if (locationContext == null) {
      return null;
    }
    return /* @__PURE__ */ React3__namespace.createElement(NavigationContext.Provider, { value: navigationContext }, /* @__PURE__ */ React3__namespace.createElement(LocationContext.Provider, { children, value: locationContext }));
  }
  function Routes({
    children,
    location
  }) {
    return useRoutes(createRoutesFromChildren(children), location);
  }
  function createRoutesFromChildren(children, parentPath = []) {
    let routes = [];
    React3__namespace.Children.forEach(children, (element, index) => {
      if (!React3__namespace.isValidElement(element)) {
        return;
      }
      let treePath = [...parentPath, index];
      if (element.type === React3__namespace.Fragment) {
        routes.push.apply(
          routes,
          createRoutesFromChildren(element.props.children, treePath)
        );
        return;
      }
      invariant(
        element.type === Route,
        `[${typeof element.type === "string" ? element.type : element.type.name}] is not a <Route> component. All component children of <Routes> must be a <Route> or <React.Fragment>`
      );
      invariant(
        !element.props.index || !element.props.children,
        "An index route cannot have child routes."
      );
      let route = {
        id: element.props.id || treePath.join("-"),
        caseSensitive: element.props.caseSensitive,
        element: element.props.element,
        Component: element.props.Component,
        index: element.props.index,
        path: element.props.path,
        middleware: element.props.middleware,
        loader: element.props.loader,
        action: element.props.action,
        hydrateFallbackElement: element.props.hydrateFallbackElement,
        HydrateFallback: element.props.HydrateFallback,
        errorElement: element.props.errorElement,
        ErrorBoundary: element.props.ErrorBoundary,
        hasErrorBoundary: element.props.hasErrorBoundary === true || element.props.ErrorBoundary != null || element.props.errorElement != null,
        shouldRevalidate: element.props.shouldRevalidate,
        handle: element.props.handle,
        lazy: element.props.lazy
      };
      if (element.props.children) {
        route.children = createRoutesFromChildren(
          element.props.children,
          treePath
        );
      }
      routes.push(route);
    });
    return routes;
  }
  var defaultMethod = "get";
  var defaultEncType = "application/x-www-form-urlencoded";
  function isHtmlElement(object) {
    return typeof HTMLElement !== "undefined" && object instanceof HTMLElement;
  }
  function isButtonElement(object) {
    return isHtmlElement(object) && object.tagName.toLowerCase() === "button";
  }
  function isFormElement(object) {
    return isHtmlElement(object) && object.tagName.toLowerCase() === "form";
  }
  function isInputElement(object) {
    return isHtmlElement(object) && object.tagName.toLowerCase() === "input";
  }
  function isModifiedEvent(event) {
    return !!(event.metaKey || event.altKey || event.ctrlKey || event.shiftKey);
  }
  function shouldProcessLinkClick(event, target) {
    return event.button === 0 && // Ignore everything but left clicks
    (!target || target === "_self") && // Let browser handle "target=_blank" etc.
    !isModifiedEvent(event);
  }
  var _formDataSupportsSubmitter = null;
  function isFormDataSubmitterSupported() {
    if (_formDataSupportsSubmitter === null) {
      try {
        new FormData(
          document.createElement("form"),
          // @ts-expect-error if FormData supports the submitter parameter, this will throw
          0
        );
        _formDataSupportsSubmitter = false;
      } catch (e) {
        _formDataSupportsSubmitter = true;
      }
    }
    return _formDataSupportsSubmitter;
  }
  var supportedFormEncTypes = /* @__PURE__ */ new Set([
    "application/x-www-form-urlencoded",
    "multipart/form-data",
    "text/plain"
  ]);
  function getFormEncType(encType) {
    if (encType != null && !supportedFormEncTypes.has(encType)) {
      warning(
        false,
        `"${encType}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${defaultEncType}"`
      );
      return null;
    }
    return encType;
  }
  function getFormSubmissionInfo(target, basename) {
    let method;
    let action;
    let encType;
    let formData;
    let body;
    if (isFormElement(target)) {
      let attr = target.getAttribute("action");
      action = attr ? stripBasename(attr, basename) : null;
      method = target.getAttribute("method") || defaultMethod;
      encType = getFormEncType(target.getAttribute("enctype")) || defaultEncType;
      formData = new FormData(target);
    } else if (isButtonElement(target) || isInputElement(target) && (target.type === "submit" || target.type === "image")) {
      let form = target.form;
      if (form == null) {
        throw new Error(
          `Cannot submit a <button> or <input type="submit"> without a <form>`
        );
      }
      let attr = target.getAttribute("formaction") || form.getAttribute("action");
      action = attr ? stripBasename(attr, basename) : null;
      method = target.getAttribute("formmethod") || form.getAttribute("method") || defaultMethod;
      encType = getFormEncType(target.getAttribute("formenctype")) || getFormEncType(form.getAttribute("enctype")) || defaultEncType;
      formData = new FormData(form, target);
      if (!isFormDataSubmitterSupported()) {
        let { name, type, value } = target;
        if (type === "image") {
          let prefix = name ? `${name}.` : "";
          formData.append(`${prefix}x`, "0");
          formData.append(`${prefix}y`, "0");
        } else if (name) {
          formData.append(name, value);
        }
      }
    } else if (isHtmlElement(target)) {
      throw new Error(
        `Cannot submit element that is not <form>, <button>, or <input type="submit|image">`
      );
    } else {
      method = defaultMethod;
      action = null;
      encType = defaultEncType;
      body = target;
    }
    if (formData && encType === "text/plain") {
      body = formData;
      formData = void 0;
    }
    return { action, method: method.toLowerCase(), encType, formData, body };
  }
  Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
  function invariant2(value, message) {
    if (value === false || value === null || typeof value === "undefined") {
      throw new Error(message);
    }
  }
  function singleFetchUrl(reqUrl, basename, trailingSlashAware, extension) {
    let url = typeof reqUrl === "string" ? new URL(
      reqUrl,
      // This can be called during the SSR flow via PrefetchPageLinksImpl so
      // don't assume window is available
      typeof window === "undefined" ? "server://singlefetch/" : window.location.origin
    ) : reqUrl;
    if (trailingSlashAware) {
      if (url.pathname.endsWith("/")) {
        url.pathname = `${url.pathname}_.${extension}`;
      } else {
        url.pathname = `${url.pathname}.${extension}`;
      }
    } else {
      if (url.pathname === "/") {
        url.pathname = `_root.${extension}`;
      } else if (basename && stripBasename(url.pathname, basename) === "/") {
        url.pathname = `${removeTrailingSlash(basename)}/_root.${extension}`;
      } else {
        url.pathname = `${removeTrailingSlash(url.pathname)}.${extension}`;
      }
    }
    return url;
  }
  async function loadRouteModule(route, routeModulesCache) {
    if (route.id in routeModulesCache) {
      return routeModulesCache[route.id];
    }
    try {
      let routeModule = await import(
        /* @vite-ignore */
        /* webpackIgnore: true */
        route.module
      );
      routeModulesCache[route.id] = routeModule;
      return routeModule;
    } catch (error) {
      console.error(
        `Error loading route module \`${route.module}\`, reloading page...`
      );
      console.error(error);
      if (window.__reactRouterContext && window.__reactRouterContext.isSpaMode && // @ts-expect-error
      void 0) ;
      window.location.reload();
      return new Promise(() => {
      });
    }
  }
  function isHtmlLinkDescriptor(object) {
    if (object == null) {
      return false;
    }
    if (object.href == null) {
      return object.rel === "preload" && typeof object.imageSrcSet === "string" && typeof object.imageSizes === "string";
    }
    return typeof object.rel === "string" && typeof object.href === "string";
  }
  async function getKeyedPrefetchLinks(matches, manifest, routeModules) {
    let links = await Promise.all(
      matches.map(async (match) => {
        let route = manifest.routes[match.route.id];
        if (route) {
          let mod = await loadRouteModule(route, routeModules);
          return mod.links ? mod.links() : [];
        }
        return [];
      })
    );
    return dedupeLinkDescriptors(
      links.flat(1).filter(isHtmlLinkDescriptor).filter((link) => link.rel === "stylesheet" || link.rel === "preload").map(
        (link) => link.rel === "stylesheet" ? { ...link, rel: "prefetch", as: "style" } : { ...link, rel: "prefetch" }
      )
    );
  }
  function getNewMatchesForLinks(page, nextMatches, currentMatches, manifest, location, mode) {
    let isNew = (match, index) => {
      if (!currentMatches[index]) return true;
      return match.route.id !== currentMatches[index].route.id;
    };
    let matchPathChanged = (match, index) => {
      var _a;
      return (
        // param change, /users/123 -> /users/456
        currentMatches[index].pathname !== match.pathname || // splat param changed, which is not present in match.path
        // e.g. /files/images/avatar.jpg -> files/finances.xls
        ((_a = currentMatches[index].route.path) == null ? void 0 : _a.endsWith("*")) && currentMatches[index].params["*"] !== match.params["*"]
      );
    };
    if (mode === "assets") {
      return nextMatches.filter(
        (match, index) => isNew(match, index) || matchPathChanged(match, index)
      );
    }
    if (mode === "data") {
      return nextMatches.filter((match, index) => {
        var _a;
        let manifestRoute = manifest.routes[match.route.id];
        if (!manifestRoute || !manifestRoute.hasLoader) {
          return false;
        }
        if (isNew(match, index) || matchPathChanged(match, index)) {
          return true;
        }
        if (match.route.shouldRevalidate) {
          let routeChoice = match.route.shouldRevalidate({
            currentUrl: new URL(
              location.pathname + location.search + location.hash,
              window.origin
            ),
            currentParams: ((_a = currentMatches[0]) == null ? void 0 : _a.params) || {},
            nextUrl: new URL(page, window.origin),
            nextParams: match.params,
            defaultShouldRevalidate: true
          });
          if (typeof routeChoice === "boolean") {
            return routeChoice;
          }
        }
        return true;
      });
    }
    return [];
  }
  function getModuleLinkHrefs(matches, manifest, { includeHydrateFallback } = {}) {
    return dedupeHrefs(
      matches.map((match) => {
        let route = manifest.routes[match.route.id];
        if (!route) return [];
        let hrefs = [route.module];
        if (route.clientActionModule) {
          hrefs = hrefs.concat(route.clientActionModule);
        }
        if (route.clientLoaderModule) {
          hrefs = hrefs.concat(route.clientLoaderModule);
        }
        if (includeHydrateFallback && route.hydrateFallbackModule) {
          hrefs = hrefs.concat(route.hydrateFallbackModule);
        }
        if (route.imports) {
          hrefs = hrefs.concat(route.imports);
        }
        return hrefs;
      }).flat(1)
    );
  }
  function dedupeHrefs(hrefs) {
    return [...new Set(hrefs)];
  }
  function sortKeys(obj) {
    let sorted = {};
    let keys = Object.keys(obj).sort();
    for (let key of keys) {
      sorted[key] = obj[key];
    }
    return sorted;
  }
  function dedupeLinkDescriptors(descriptors, preloads) {
    let set = /* @__PURE__ */ new Set();
    new Set(preloads);
    return descriptors.reduce((deduped, descriptor) => {
      let key = JSON.stringify(sortKeys(descriptor));
      if (!set.has(key)) {
        set.add(key);
        deduped.push({ key, link: descriptor });
      }
      return deduped;
    }, []);
  }
  function useDataRouterContext2() {
    let context = React3__namespace.useContext(DataRouterContext);
    invariant2(
      context,
      "You must render this element inside a <DataRouterContext.Provider> element"
    );
    return context;
  }
  function useDataRouterStateContext() {
    let context = React3__namespace.useContext(DataRouterStateContext);
    invariant2(
      context,
      "You must render this element inside a <DataRouterStateContext.Provider> element"
    );
    return context;
  }
  var FrameworkContext = React3__namespace.createContext(void 0);
  FrameworkContext.displayName = "FrameworkContext";
  function useFrameworkContext() {
    let context = React3__namespace.useContext(FrameworkContext);
    invariant2(
      context,
      "You must render this element inside a <HydratedRouter> element"
    );
    return context;
  }
  function usePrefetchBehavior(prefetch, theirElementProps) {
    let frameworkContext = React3__namespace.useContext(FrameworkContext);
    let [maybePrefetch, setMaybePrefetch] = React3__namespace.useState(false);
    let [shouldPrefetch, setShouldPrefetch] = React3__namespace.useState(false);
    let { onFocus, onBlur, onMouseEnter, onMouseLeave, onTouchStart } = theirElementProps;
    let ref = React3__namespace.useRef(null);
    React3__namespace.useEffect(() => {
      if (prefetch === "render") {
        setShouldPrefetch(true);
      }
      if (prefetch === "viewport") {
        let callback = (entries) => {
          entries.forEach((entry) => {
            setShouldPrefetch(entry.isIntersecting);
          });
        };
        let observer = new IntersectionObserver(callback, { threshold: 0.5 });
        if (ref.current) observer.observe(ref.current);
        return () => {
          observer.disconnect();
        };
      }
    }, [prefetch]);
    React3__namespace.useEffect(() => {
      if (maybePrefetch) {
        let id = setTimeout(() => {
          setShouldPrefetch(true);
        }, 100);
        return () => {
          clearTimeout(id);
        };
      }
    }, [maybePrefetch]);
    let setIntent = () => {
      setMaybePrefetch(true);
    };
    let cancelIntent = () => {
      setMaybePrefetch(false);
      setShouldPrefetch(false);
    };
    if (!frameworkContext) {
      return [false, ref, {}];
    }
    if (prefetch !== "intent") {
      return [shouldPrefetch, ref, {}];
    }
    return [
      shouldPrefetch,
      ref,
      {
        onFocus: composeEventHandlers(onFocus, setIntent),
        onBlur: composeEventHandlers(onBlur, cancelIntent),
        onMouseEnter: composeEventHandlers(onMouseEnter, setIntent),
        onMouseLeave: composeEventHandlers(onMouseLeave, cancelIntent),
        onTouchStart: composeEventHandlers(onTouchStart, setIntent)
      }
    ];
  }
  function composeEventHandlers(theirHandler, ourHandler) {
    return (event) => {
      theirHandler && theirHandler(event);
      if (!event.defaultPrevented) {
        ourHandler(event);
      }
    };
  }
  function PrefetchPageLinks({ page, ...linkProps }) {
    let rsc = useIsRSCRouterContext();
    let { nonce: contextNonce } = useFrameworkContext();
    let { router } = useDataRouterContext2();
    let matches = React3__namespace.useMemo(
      () => matchRoutes(router.routes, page, router.basename),
      [router.routes, page, router.basename]
    );
    if (!matches) {
      return null;
    }
    if (linkProps.nonce == null && contextNonce) {
      linkProps = { ...linkProps, nonce: contextNonce };
    }
    if (rsc) {
      return /* @__PURE__ */ React3__namespace.createElement(RSCPrefetchPageLinksImpl, { page, matches, ...linkProps });
    }
    return /* @__PURE__ */ React3__namespace.createElement(PrefetchPageLinksImpl, { page, matches, ...linkProps });
  }
  function useKeyedPrefetchLinks(matches) {
    let { manifest, routeModules } = useFrameworkContext();
    let [keyedPrefetchLinks, setKeyedPrefetchLinks] = React3__namespace.useState([]);
    React3__namespace.useEffect(() => {
      let interrupted = false;
      void getKeyedPrefetchLinks(matches, manifest, routeModules).then(
        (links) => {
          if (!interrupted) {
            setKeyedPrefetchLinks(links);
          }
        }
      );
      return () => {
        interrupted = true;
      };
    }, [matches, manifest, routeModules]);
    return keyedPrefetchLinks;
  }
  function RSCPrefetchPageLinksImpl({
    page,
    matches: nextMatches,
    ...linkProps
  }) {
    let location = useLocation();
    let { future } = useFrameworkContext();
    let { basename } = useDataRouterContext2();
    let dataHrefs = React3__namespace.useMemo(() => {
      if (page === location.pathname + location.search + location.hash) {
        return [];
      }
      let url = singleFetchUrl(
        page,
        basename,
        future.v8_trailingSlashAwareDataRequests,
        "rsc"
      );
      let hasSomeRoutesWithShouldRevalidate = false;
      let targetRoutes = [];
      for (let match of nextMatches) {
        if (typeof match.route.shouldRevalidate === "function") {
          hasSomeRoutesWithShouldRevalidate = true;
        } else {
          targetRoutes.push(match.route.id);
        }
      }
      if (hasSomeRoutesWithShouldRevalidate && targetRoutes.length > 0) {
        url.searchParams.set("_routes", targetRoutes.join(","));
      }
      return [url.pathname + url.search];
    }, [
      basename,
      future.v8_trailingSlashAwareDataRequests,
      page,
      location,
      nextMatches
    ]);
    return /* @__PURE__ */ React3__namespace.createElement(React3__namespace.Fragment, null, dataHrefs.map((href) => /* @__PURE__ */ React3__namespace.createElement("link", { key: href, rel: "prefetch", as: "fetch", href, ...linkProps })));
  }
  function PrefetchPageLinksImpl({
    page,
    matches: nextMatches,
    ...linkProps
  }) {
    let location = useLocation();
    let { future, manifest, routeModules } = useFrameworkContext();
    let { basename } = useDataRouterContext2();
    let { loaderData, matches } = useDataRouterStateContext();
    let newMatchesForData = React3__namespace.useMemo(
      () => getNewMatchesForLinks(
        page,
        nextMatches,
        matches,
        manifest,
        location,
        "data"
      ),
      [page, nextMatches, matches, manifest, location]
    );
    let newMatchesForAssets = React3__namespace.useMemo(
      () => getNewMatchesForLinks(
        page,
        nextMatches,
        matches,
        manifest,
        location,
        "assets"
      ),
      [page, nextMatches, matches, manifest, location]
    );
    let dataHrefs = React3__namespace.useMemo(() => {
      if (page === location.pathname + location.search + location.hash) {
        return [];
      }
      let routesParams = /* @__PURE__ */ new Set();
      let foundOptOutRoute = false;
      nextMatches.forEach((m) => {
        var _a;
        let manifestRoute = manifest.routes[m.route.id];
        if (!manifestRoute || !manifestRoute.hasLoader) {
          return;
        }
        if (!newMatchesForData.some((m2) => m2.route.id === m.route.id) && m.route.id in loaderData && ((_a = routeModules[m.route.id]) == null ? void 0 : _a.shouldRevalidate)) {
          foundOptOutRoute = true;
        } else if (manifestRoute.hasClientLoader) {
          foundOptOutRoute = true;
        } else {
          routesParams.add(m.route.id);
        }
      });
      if (routesParams.size === 0) {
        return [];
      }
      let url = singleFetchUrl(
        page,
        basename,
        future.v8_trailingSlashAwareDataRequests,
        "data"
      );
      if (foundOptOutRoute && routesParams.size > 0) {
        url.searchParams.set(
          "_routes",
          nextMatches.filter((m) => routesParams.has(m.route.id)).map((m) => m.route.id).join(",")
        );
      }
      return [url.pathname + url.search];
    }, [
      basename,
      future.v8_trailingSlashAwareDataRequests,
      loaderData,
      location,
      manifest,
      newMatchesForData,
      nextMatches,
      page,
      routeModules
    ]);
    let moduleHrefs = React3__namespace.useMemo(
      () => getModuleLinkHrefs(newMatchesForAssets, manifest),
      [newMatchesForAssets, manifest]
    );
    let keyedPrefetchLinks = useKeyedPrefetchLinks(newMatchesForAssets);
    return /* @__PURE__ */ React3__namespace.createElement(React3__namespace.Fragment, null, dataHrefs.map((href) => /* @__PURE__ */ React3__namespace.createElement("link", { key: href, rel: "prefetch", as: "fetch", href, ...linkProps })), moduleHrefs.map((href) => /* @__PURE__ */ React3__namespace.createElement("link", { key: href, rel: "modulepreload", href, ...linkProps })), keyedPrefetchLinks.map(({ key, link }) => (
      // these don't spread `linkProps` because they are full link descriptors
      // already with their own props
      /* @__PURE__ */ React3__namespace.createElement(
        "link",
        {
          key,
          nonce: linkProps.nonce,
          ...link,
          crossOrigin: link.crossOrigin ?? linkProps.crossOrigin
        }
      )
    )));
  }
  function mergeRefs(...refs) {
    return (value) => {
      refs.forEach((ref) => {
        if (typeof ref === "function") {
          ref(value);
        } else if (ref != null) {
          ref.current = value;
        }
      });
    };
  }
  var isBrowser2 = typeof window !== "undefined" && typeof window.document !== "undefined" && typeof window.document.createElement !== "undefined";
  try {
    if (isBrowser2) {
      window.__reactRouterVersion = // @ts-expect-error
      "7.18.4";
    }
  } catch (e) {
  }
  function HashRouter({
    basename,
    children,
    useTransitions,
    window: window2
  }) {
    let historyRef = React3__namespace.useRef();
    if (historyRef.current == null) {
      historyRef.current = createHashHistory({ window: window2, v5Compat: true });
    }
    let history = historyRef.current;
    let [state, setStateImpl] = React3__namespace.useState({
      action: history.action,
      location: history.location
    });
    let setState = React3__namespace.useCallback(
      (newState) => {
        if (useTransitions === false) {
          setStateImpl(newState);
        } else {
          React3__namespace.startTransition(() => setStateImpl(newState));
        }
      },
      [useTransitions]
    );
    React3__namespace.useLayoutEffect(() => history.listen(setState), [history, setState]);
    return /* @__PURE__ */ React3__namespace.createElement(
      Router,
      {
        basename,
        children,
        location: state.location,
        navigationType: state.action,
        navigator: history,
        useTransitions
      }
    );
  }
  var Link = React3__namespace.forwardRef(
    function LinkWithRef({
      onClick,
      discover = "render",
      prefetch = "none",
      relative,
      reloadDocument,
      replace: replace2,
      mask,
      state,
      target,
      to,
      preventScrollReset,
      viewTransition,
      defaultShouldRevalidate,
      ...rest
    }, forwardedRef) {
      let { basename, navigator: navigator2, useTransitions } = React3__namespace.useContext(NavigationContext);
      let isAbsolute = typeof to === "string" && ABSOLUTE_URL_REGEX.test(to);
      let parsed = parseToInfo(to, basename);
      to = parsed.to;
      let href = useHref(to, { relative });
      let location = useLocation();
      let maskedHref = null;
      if (mask) {
        let resolved = resolveTo(
          mask,
          [],
          location.mask ? location.mask.pathname : "/",
          true
        );
        if (basename !== "/") {
          resolved.pathname = resolved.pathname === "/" ? basename : joinPaths([basename, resolved.pathname]);
        }
        maskedHref = navigator2.createHref(resolved);
      }
      let [shouldPrefetch, prefetchRef, prefetchHandlers] = usePrefetchBehavior(
        prefetch,
        rest
      );
      let internalOnClick = useLinkClickHandler(to, {
        replace: replace2,
        mask,
        state,
        target,
        preventScrollReset,
        relative,
        viewTransition,
        defaultShouldRevalidate,
        useTransitions
      });
      function handleClick(event) {
        if (onClick) onClick(event);
        if (!event.defaultPrevented) {
          internalOnClick(event);
        }
      }
      let isSpaLink = !(parsed.isExternal || reloadDocument);
      let link = (
        // eslint-disable-next-line jsx-a11y/anchor-has-content
        /* @__PURE__ */ React3__namespace.createElement(
          "a",
          {
            ...rest,
            ...prefetchHandlers,
            href: (isSpaLink ? maskedHref : void 0) || parsed.absoluteURL || href,
            onClick: isSpaLink ? handleClick : onClick,
            ref: mergeRefs(forwardedRef, prefetchRef),
            target,
            "data-discover": !isAbsolute && discover === "render" ? "true" : void 0
          }
        )
      );
      return shouldPrefetch && !isAbsolute ? /* @__PURE__ */ React3__namespace.createElement(React3__namespace.Fragment, null, link, /* @__PURE__ */ React3__namespace.createElement(PrefetchPageLinks, { page: href })) : link;
    }
  );
  Link.displayName = "Link";
  var NavLink = React3__namespace.forwardRef(
    function NavLinkWithRef({
      "aria-current": ariaCurrentProp = "page",
      caseSensitive = false,
      className: classNameProp = "",
      end = false,
      style: styleProp,
      to,
      viewTransition,
      children,
      ...rest
    }, ref) {
      let path = useResolvedPath(to, { relative: rest.relative });
      let location = useLocation();
      let routerState = React3__namespace.useContext(DataRouterStateContext);
      let { navigator: navigator2, basename } = React3__namespace.useContext(NavigationContext);
      let isTransitioning = routerState != null && // Conditional usage is OK here because the usage of a data router is static
      // eslint-disable-next-line react-hooks/rules-of-hooks
      useViewTransitionState(path) && viewTransition === true;
      let toPathname = navigator2.encodeLocation ? navigator2.encodeLocation(path).pathname : path.pathname;
      let locationPathname = location.pathname;
      let nextLocationPathname = routerState && routerState.navigation && routerState.navigation.location ? routerState.navigation.location.pathname : null;
      if (!caseSensitive) {
        locationPathname = locationPathname.toLowerCase();
        nextLocationPathname = nextLocationPathname ? nextLocationPathname.toLowerCase() : null;
        toPathname = toPathname.toLowerCase();
      }
      if (nextLocationPathname && basename) {
        nextLocationPathname = stripBasename(nextLocationPathname, basename) || nextLocationPathname;
      }
      const endSlashPosition = toPathname !== "/" && toPathname.endsWith("/") ? toPathname.length - 1 : toPathname.length;
      let isActive = locationPathname === toPathname || !end && locationPathname.startsWith(toPathname) && locationPathname.charAt(endSlashPosition) === "/";
      let isPending = nextLocationPathname != null && (nextLocationPathname === toPathname || !end && nextLocationPathname.startsWith(toPathname) && nextLocationPathname.charAt(toPathname.length) === "/");
      let renderProps = {
        isActive,
        isPending,
        isTransitioning
      };
      let ariaCurrent = isActive ? ariaCurrentProp : void 0;
      let className;
      if (typeof classNameProp === "function") {
        className = classNameProp(renderProps);
      } else {
        className = [
          classNameProp,
          isActive ? "active" : null,
          isPending ? "pending" : null,
          isTransitioning ? "transitioning" : null
        ].filter(Boolean).join(" ");
      }
      let style = typeof styleProp === "function" ? styleProp(renderProps) : styleProp;
      return /* @__PURE__ */ React3__namespace.createElement(
        Link,
        {
          ...rest,
          "aria-current": ariaCurrent,
          className,
          ref,
          style,
          to,
          viewTransition
        },
        typeof children === "function" ? children(renderProps) : children
      );
    }
  );
  NavLink.displayName = "NavLink";
  var Form = React3__namespace.forwardRef(
    ({
      discover = "render",
      fetcherKey,
      navigate,
      reloadDocument,
      replace: replace2,
      state,
      method = defaultMethod,
      action,
      onSubmit,
      relative,
      preventScrollReset,
      viewTransition,
      defaultShouldRevalidate,
      ...props
    }, forwardedRef) => {
      let { useTransitions } = React3__namespace.useContext(NavigationContext);
      let submit = useSubmit();
      let formAction = useFormAction(action, { relative });
      let formMethod = method.toLowerCase() === "get" ? "get" : "post";
      let isAbsolute = typeof action === "string" && ABSOLUTE_URL_REGEX.test(action);
      let submitHandler = (event) => {
        onSubmit && onSubmit(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        let submitter = event.nativeEvent.submitter;
        let submitMethod = (submitter == null ? void 0 : submitter.getAttribute("formmethod")) || method;
        let doSubmit = () => submit(submitter || event.currentTarget, {
          fetcherKey,
          method: submitMethod,
          navigate,
          replace: replace2,
          state,
          relative,
          preventScrollReset,
          viewTransition,
          defaultShouldRevalidate
        });
        if (useTransitions && navigate !== false) {
          React3__namespace.startTransition(() => doSubmit());
        } else {
          doSubmit();
        }
      };
      return /* @__PURE__ */ React3__namespace.createElement(
        "form",
        {
          ref: forwardedRef,
          method: formMethod,
          action: formAction,
          onSubmit: reloadDocument ? onSubmit : submitHandler,
          ...props,
          "data-discover": !isAbsolute && discover === "render" ? "true" : void 0
        }
      );
    }
  );
  Form.displayName = "Form";
  function getDataRouterConsoleError2(hookName) {
    return `${hookName} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`;
  }
  function useDataRouterContext3(hookName) {
    let ctx = React3__namespace.useContext(DataRouterContext);
    invariant(ctx, getDataRouterConsoleError2(hookName));
    return ctx;
  }
  function useLinkClickHandler(to, {
    target,
    replace: replaceProp,
    mask,
    state,
    preventScrollReset,
    relative,
    viewTransition,
    defaultShouldRevalidate,
    useTransitions
  } = {}) {
    let navigate = useNavigate();
    let location = useLocation();
    let path = useResolvedPath(to, { relative });
    return React3__namespace.useCallback(
      (event) => {
        if (shouldProcessLinkClick(event, target)) {
          event.preventDefault();
          let replace2 = replaceProp !== void 0 ? replaceProp : createPath(location) === createPath(path);
          let doNavigate = () => navigate(to, {
            replace: replace2,
            mask,
            state,
            preventScrollReset,
            relative,
            viewTransition,
            defaultShouldRevalidate
          });
          if (useTransitions) {
            React3__namespace.startTransition(() => doNavigate());
          } else {
            doNavigate();
          }
        }
      },
      [
        location,
        navigate,
        path,
        replaceProp,
        mask,
        state,
        target,
        to,
        preventScrollReset,
        relative,
        viewTransition,
        defaultShouldRevalidate,
        useTransitions
      ]
    );
  }
  var fetcherId = 0;
  var getUniqueFetcherId = () => `__${String(++fetcherId)}__`;
  function useSubmit() {
    let { router } = useDataRouterContext3(
      "useSubmit"
      /* UseSubmit */
    );
    let { basename } = React3__namespace.useContext(NavigationContext);
    let currentRouteId = useRouteId();
    let routerFetch = router.fetch;
    let routerNavigate = router.navigate;
    return React3__namespace.useCallback(
      async (target, options = {}) => {
        let { action, method, encType, formData, body } = getFormSubmissionInfo(
          target,
          basename
        );
        if (options.navigate === false) {
          let key = options.fetcherKey || getUniqueFetcherId();
          await routerFetch(key, currentRouteId, options.action || action, {
            defaultShouldRevalidate: options.defaultShouldRevalidate,
            preventScrollReset: options.preventScrollReset,
            formData,
            body,
            formMethod: options.method || method,
            formEncType: options.encType || encType,
            flushSync: options.flushSync
          });
        } else {
          await routerNavigate(options.action || action, {
            defaultShouldRevalidate: options.defaultShouldRevalidate,
            preventScrollReset: options.preventScrollReset,
            formData,
            body,
            formMethod: options.method || method,
            formEncType: options.encType || encType,
            replace: options.replace,
            state: options.state,
            fromRouteId: currentRouteId,
            flushSync: options.flushSync,
            viewTransition: options.viewTransition
          });
        }
      },
      [routerFetch, routerNavigate, basename, currentRouteId]
    );
  }
  function useFormAction(action, { relative } = {}) {
    let { basename } = React3__namespace.useContext(NavigationContext);
    let routeContext = React3__namespace.useContext(RouteContext);
    invariant(routeContext, "useFormAction must be used inside a RouteContext");
    let [match] = routeContext.matches.slice(-1);
    let path = { ...useResolvedPath(action ? action : ".", { relative }) };
    let location = useLocation();
    if (action == null) {
      path.search = location.search;
      let params = new URLSearchParams(path.search);
      let indexValues = params.getAll("index");
      let hasNakedIndexParam = indexValues.some((v) => v === "");
      if (hasNakedIndexParam) {
        params.delete("index");
        indexValues.filter((v) => v).forEach((v) => params.append("index", v));
        let qs = params.toString();
        path.search = qs ? `?${qs}` : "";
      }
    }
    if ((!action || action === ".") && match.route.index) {
      path.search = path.search ? path.search.replace(/^\?/, "?index&") : "?index";
    }
    if (basename !== "/") {
      path.pathname = path.pathname === "/" ? basename : joinPaths([basename, path.pathname]);
    }
    return createPath(path);
  }
  function useViewTransitionState(to, { relative } = {}) {
    let vtContext = React3__namespace.useContext(ViewTransitionContext);
    invariant(
      vtContext != null,
      "`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?"
    );
    let { basename } = useDataRouterContext3(
      "useViewTransitionState"
      /* useViewTransitionState */
    );
    let path = useResolvedPath(to, { relative });
    if (!vtContext.isTransitioning) {
      return false;
    }
    let currentPath = stripBasename(vtContext.currentLocation.pathname, basename) || vtContext.currentLocation.pathname;
    let nextPath = stripBasename(vtContext.nextLocation.pathname, basename) || vtContext.nextLocation.pathname;
    return matchPath(path.pathname, nextPath) != null || matchPath(path.pathname, currentPath) != null;
  }
  function cn(...classes) {
    return classes.filter(Boolean).join(" ");
  }
  const inputCls = "lal-h-9 lal-rounded-md lal-border lal-border-input lal-bg-card lal-px-3 lal-text-sm lal-text-foreground placeholder:lal-text-muted-foreground disabled:lal-opacity-50";
  cn(inputCls, "lal-w-full lal-max-w-md");
  const textareaCls = "lal-w-full lal-max-w-xl lal-rounded-md lal-border lal-border-input lal-bg-card lal-px-3 lal-py-2 lal-text-sm lal-text-foreground disabled:lal-opacity-50";
  const selectCls = cn(inputCls, "lal-pr-8");
  const tableWrapCls = "lal-overflow-x-auto lal-rounded-lg lal-border lal-bg-card";
  const tableCls = "lal-w-full lal-text-sm";
  const thCls = "lal-bg-muted/40 lal-px-4 lal-py-2.5 lal-text-left lal-text-xs lal-font-semibold lal-text-muted-foreground";
  const tdCls = "lal-border-t lal-px-4 lal-py-3 lal-text-left lal-align-middle";
  const buttonBase = "lal-inline-flex lal-items-center lal-justify-center lal-gap-1.5 lal-whitespace-nowrap lal-rounded-md lal-text-sm lal-font-medium lal-no-underline lal-cursor-pointer lal-transition-colors disabled:lal-pointer-events-none disabled:lal-opacity-50";
  const buttonVariants = {
    primary: "lal-h-9 lal-px-4 lal-bg-primary lal-text-primary-foreground hover:lal-bg-primary/90 hover:lal-text-primary-foreground",
    secondary: "lal-h-9 lal-px-4 lal-border lal-border-input lal-bg-card lal-text-foreground hover:lal-bg-muted hover:lal-text-foreground",
    success: "lal-h-9 lal-px-4 lal-bg-success lal-text-success-foreground hover:lal-bg-success/90 hover:lal-text-success-foreground",
    danger: "lal-h-9 lal-px-4 lal-border lal-border-destructive/40 lal-bg-card lal-text-destructive hover:lal-bg-destructive/10 hover:lal-text-destructive",
    link: "lal-bg-transparent lal-p-0 lal-text-primary hover:lal-underline hover:lal-text-primary"
  };
  function buttonClass(variant = "secondary") {
    return cn(buttonBase, buttonVariants[variant]);
  }
  function Button({ variant = "secondary", className, ...props }) {
    return /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: cn(buttonClass(variant), className), ...props });
  }
  function Icon({ children, className = "lal-h-4 lal-w-4" }) {
    return /* @__PURE__ */ jsxRuntime.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: cn("lal-shrink-0", className), children });
  }
  function Chevron({ open }) {
    return /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: cn("lal-h-4 lal-w-4 lal-text-muted-foreground lal-transition-transform", open && "lal-rotate-180"), children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 9 6 6 6-6" }) });
  }
  function Card({ id, title, description, children, actions, collapsible = true }) {
    const [open, setOpen] = React3.useState(true);
    const [flash, setFlash] = React3.useState(false);
    const ref = React3.useRef(null);
    const { hash } = useLocation();
    const canCollapse = collapsible && !actions;
    React3.useEffect(() => {
      if (!id || hash !== `#${id}`) return;
      setOpen(true);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const show = setTimeout(() => {
        var _a;
        (_a = ref.current) == null ? void 0 : _a.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        setFlash(true);
      }, 150);
      const hide = setTimeout(() => setFlash(false), 3e3);
      return () => {
        clearTimeout(show);
        clearTimeout(hide);
      };
    }, [hash, id]);
    const heading = /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "lal-text-sm lal-font-semibold", children: title }),
      description && /* @__PURE__ */ jsxRuntime.jsx("p", { className: "lal-mt-0.5 lal-mb-0 lal-text-xs lal-text-muted-foreground", children: description })
    ] });
    return /* @__PURE__ */ jsxRuntime.jsxs("section", { ref, id, className: cn("lal-mb-5 lal-rounded-lg lal-border lal-bg-card lal-text-card-foreground lal-shadow-card lal-transition-shadow lal-duration-500", flash && "lal-ring-2 lal-ring-warning/70"), children: [
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: cn("lal-flex lal-items-center lal-justify-between lal-gap-4 lal-px-6 lal-py-4", open && "lal-border-b"), children: canCollapse ? /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", "aria-expanded": open, onClick: () => setOpen(!open), className: "lal-flex lal-flex-1 lal-cursor-pointer lal-items-center lal-justify-between lal-gap-4 lal-bg-transparent lal-p-0 lal-text-left", children: [
        heading,
        /* @__PURE__ */ jsxRuntime.jsx(Chevron, { open })
      ] }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        heading,
        actions
      ] }) }),
      open && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "lal-px-6 lal-py-4", children })
    ] });
  }
  function Field({ label, help, render }) {
    const id = React3.useId();
    return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-flex lal-flex-col lal-gap-1.5 lal-py-2", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { htmlFor: id, className: "lal-text-sm lal-font-medium", children: label }),
        help && /* @__PURE__ */ jsxRuntime.jsx("p", { className: "lal-mt-0.5 lal-mb-0 lal-text-xs lal-text-muted-foreground", children: help })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { children: render(id) })
    ] });
  }
  function Toggle({ id, checked, onChange, disabled }) {
    return /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        id,
        type: "button",
        role: "switch",
        "aria-checked": checked,
        disabled,
        onClick: () => onChange(!checked),
        className: cn(
          "lal-relative lal-inline-flex lal-items-center lal-p-0 lal-h-6 lal-w-11 lal-shrink-0 lal-cursor-pointer lal-rounded-full lal-transition-colors",
          checked ? "lal-bg-primary" : "lal-bg-muted-foreground/40",
          disabled && "lal-opacity-50 lal-cursor-not-allowed"
        ),
        children: /* @__PURE__ */ jsxRuntime.jsx("span", { className: cn("lal-inline-block lal-h-5 lal-w-5 lal-rounded-full lal-bg-white lal-shadow lal-transition-transform", checked ? "lal-translate-x-5" : "lal-translate-x-0.5") })
      }
    );
  }
  const noticeTones = {
    success: "lal-border-green-300 lal-bg-green-50 lal-text-green-900",
    error: "lal-border-red-300 lal-bg-red-50 lal-text-red-900",
    warning: "lal-border-amber-300 lal-bg-amber-50 lal-text-amber-900",
    info: "lal-border-sky-300 lal-bg-sky-50 lal-text-sky-900"
  };
  function Notice({ type, children, onDismiss }) {
    return /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-lal-notice": type, className: cn("lal-my-3 lal-flex lal-items-center lal-justify-between lal-gap-3 lal-rounded-md lal-border lal-p-4 lal-text-sm lal-font-medium", noticeTones[type]), role: type === "error" ? "alert" : "status", children: [
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: "lal-m-0", children }),
      onDismiss && /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: "lal-cursor-pointer lal-bg-transparent lal-p-0 lal-text-lg lal-leading-none lal-text-inherit", onClick: onDismiss, "aria-label": "Dismiss", children: "×" })
    ] });
  }
  function NumberInput({ id, value, onChange, min, max, className = "lal-w-28" }) {
    const [text, setText] = React3.useState(String(value ?? ""));
    React3.useEffect(() => {
      if (String(value) !== text && Number(text) !== value) setText(String(value ?? ""));
    }, [value]);
    return /* @__PURE__ */ jsxRuntime.jsx(
      "input",
      {
        id,
        type: "number",
        inputMode: "numeric",
        min,
        max,
        className: cn(inputCls, className),
        value: text,
        onChange: (e) => {
          setText(e.target.value);
          if (/^\d+$/.test(e.target.value)) onChange(Number(e.target.value));
        }
      }
    );
  }
  function formatTime(ts) {
    return ts ? new Date(ts * 1e3).toLocaleString() : "—";
  }
  function relativeTime(ts) {
    if (!ts) return "—";
    const s = Math.max(0, Math.round(Date.now() / 1e3 - ts));
    if (s < 60) return `${s}s`;
    if (s < 3600) return `${Math.round(s / 60)}m`;
    if (s < 86400) return `${Math.round(s / 3600)}h`;
    return `${Math.round(s / 86400)}d`;
  }
  const ActionSlot = React3.createContext(null);
  function SaveBar({ formId, saving, dirty }) {
    const slot = React3.useContext(ActionSlot);
    if (!slot) return null;
    return ReactDOM2.createPortal(
      /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        dirty && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "lal-rounded-full lal-bg-amber-100 lal-px-2.5 lal-py-1 lal-text-xs lal-font-medium lal-text-amber-900", children: i18n.__("Unsaved changes", "web357-limit-active-logins") }),
        /* @__PURE__ */ jsxRuntime.jsx(Button, { type: "submit", form: formId, variant: "success", disabled: saving, className: dirty ? "lal-animate-glow" : void 0, children: saving ? i18n.__("Saving…", "web357-limit-active-logins") : i18n.__("Save settings", "web357-limit-active-logins") })
      ] }),
      slot
    );
  }
  function buildEntries() {
    const dashboard = i18n.__("Dashboard", "web357-limit-active-logins");
    const settings = i18n.__("Settings", "web357-limit-active-logins");
    return [
      { group: dashboard, path: "/", label: i18n.__("Current behaviour", "web357-limit-active-logins"), keywords: "overview summary limit mode administrators" },
      { group: dashboard, path: "/#sessions", label: i18n.__("Active sessions", "web357-limit-active-logins"), keywords: "users devices logged in log out search role ip browser" },
      { group: settings, path: "/settings/general#limit", label: i18n.__("Maximum active logins", "web357-limit-active-logins"), keywords: "limit devices simultaneous login mode block allow logout all idle exempt administrators" },
      { group: settings, path: "/settings/general#uninstall", label: i18n.__("Keep data when the plugin is deleted", "web357-limit-active-logins"), keywords: "uninstall remove delete data" },
      { group: settings, path: "/settings/ip#ip", label: i18n.__("Visitor IP address", "web357-limit-active-logins"), keywords: "cloudflare proxy load balancer trusted forwarded remote addr" }
    ];
  }
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  function SearchCommand() {
    const [open, setOpen] = React3.useState(false);
    const [query, setQuery] = React3.useState("");
    const [active, setActive] = React3.useState(0);
    const dialog = React3.useRef(null);
    const navigate = useNavigate();
    const entries = React3.useMemo(buildEntries, []);
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const results = entries.filter((e) => {
      const haystack = `${e.label} ${e.group} ${e.keywords ?? ""}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
    React3.useEffect(() => {
      const onKey = (e) => {
        if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          setOpen((o) => !o);
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, []);
    React3.useEffect(() => {
      const el = dialog.current;
      if (!el) return;
      if (open && !el.open) {
        setQuery("");
        setActive(0);
        el.showModal();
      } else if (!open && el.open) {
        el.close();
      }
    }, [open]);
    React3.useEffect(() => {
      var _a;
      (_a = document.getElementById(`lal-search-option-${active}`)) == null ? void 0 : _a.scrollIntoView({ block: "nearest" });
    }, [active]);
    const go = (entry) => {
      if (!entry) return;
      setOpen(false);
      navigate(entry.path);
    };
    const onKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        go(results[active]);
      }
    };
    return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setOpen(true),
          className: "lal-inline-flex lal-cursor-pointer lal-items-center lal-gap-1.5 lal-bg-transparent lal-p-0 lal-text-sm lal-text-nav-foreground/70 lal-transition-colors hover:lal-text-nav-foreground",
          title: i18n.__("Search settings and screens", "web357-limit-active-logins"),
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs(Icon, { children: [
              /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "11", cy: "11", r: "8" }),
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m21 21-4.3-4.3" })
            ] }),
            i18n.__("Search", "web357-limit-active-logins"),
            /* @__PURE__ */ jsxRuntime.jsx("kbd", { className: "lal-hidden lal-h-5 lal-items-center lal-rounded lal-border lal-border-nav-foreground/20 lal-bg-nav-foreground/10 lal-px-1.5 lal-font-mono lal-text-[10px] lal-font-medium lal-text-nav-foreground/70 md:lal-inline-flex", children: isMac ? "⌘K" : "Ctrl K" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "dialog",
        {
          ref: dialog,
          onClose: () => setOpen(false),
          onClick: (e) => e.target === e.currentTarget && setOpen(false),
          "aria-label": i18n.__("Search", "web357-limit-active-logins"),
          className: "lal-mx-auto lal-mb-auto lal-mt-[12vh] lal-w-[min(560px,92vw)] lal-overflow-hidden lal-rounded-lg lal-bg-card lal-p-0 lal-text-foreground lal-shadow-xl",
          children: open && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "text",
                role: "combobox",
                "aria-expanded": "true",
                "aria-controls": "lal-search-list",
                "aria-activedescendant": results.length ? `lal-search-option-${active}` : void 0,
                "aria-label": i18n.__("Search settings and screens", "web357-limit-active-logins"),
                placeholder: i18n.__("Search settings and screens…", "web357-limit-active-logins"),
                value: query,
                onChange: (e) => {
                  setQuery(e.target.value);
                  setActive(0);
                },
                onKeyDown,
                className: cn(inputCls, "lal-h-12 lal-w-full lal-rounded-none lal-border-0 lal-border-b lal-px-4")
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsxs("ul", { id: "lal-search-list", role: "listbox", className: "lal-m-0 lal-max-h-80 lal-list-none lal-overflow-y-auto lal-p-1", children: [
              results.length === 0 && /* @__PURE__ */ jsxRuntime.jsx("li", { className: "lal-px-3 lal-py-6 lal-text-center lal-text-sm lal-text-muted-foreground", children: i18n.__("No results found.", "web357-limit-active-logins") }),
              results.map((entry, i) => /* @__PURE__ */ jsxRuntime.jsxs(
                "li",
                {
                  id: `lal-search-option-${i}`,
                  role: "option",
                  "aria-selected": i === active,
                  onMouseMove: () => setActive(i),
                  onClick: () => go(entry),
                  className: cn("lal-m-0 lal-flex lal-cursor-pointer lal-items-center lal-justify-between lal-gap-4 lal-rounded-md lal-px-3 lal-py-2 lal-text-sm", i === active && "lal-bg-accent lal-text-accent-foreground"),
                  children: [
                    /* @__PURE__ */ jsxRuntime.jsx("span", { children: entry.label }),
                    /* @__PURE__ */ jsxRuntime.jsx("span", { className: cn("lal-text-xs", i === active ? "lal-text-accent-foreground/80" : "lal-text-muted-foreground"), children: entry.group })
                  ]
                },
                entry.label + entry.path
              ))
            ] })
          ] })
        }
      )
    ] });
  }
  const config = window.web357LimitActiveLogins;
  class ApiError extends Error {
  }
  async function call(action, method, params = {}, body) {
    const query = new URLSearchParams({ action: `web357_lal_${action}` });
    Object.entries(params).forEach(([k, v]) => query.set(k, String(v)));
    const res = await fetch(`${config.ajaxUrl}?${query.toString()}`, {
      method,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-WP-Nonce": config.nonce },
      body: body === void 0 ? void 0 : JSON.stringify(body)
    });
    let json;
    try {
      json = await res.json();
    } catch {
      throw new ApiError(`Request failed (${res.status}).`);
    }
    if (!json.success || json.data === void 0) {
      throw new ApiError(json.message || `Request failed (${res.status}).`);
    }
    return { data: json.data, message: json.message ?? "" };
  }
  const api = {
    getSettings: () => call("settings_get", "GET"),
    saveSettings: (values) => call("settings_save", "POST", {}, values),
    listSessions: (params) => call("sessions_list", "GET", params),
    endSession: (userId, sessionId) => call("sessions_endSession", "POST", {}, { user_id: userId, session_id: sessionId }),
    endUser: (user) => call("sessions_endUser", "POST", {}, { user }),
    endAll: () => call("sessions_endAll", "POST", {}, {})
  };
  const Ctx = React3.createContext(null);
  function SettingsProvider({ children }) {
    const [settings, setSettings] = React3.useState(null);
    const [meta, setMeta] = React3.useState(null);
    const [error, setError] = React3.useState("");
    React3.useEffect(() => {
      api.getSettings().then(({ data }) => {
        setSettings(data.settings);
        setMeta(data.meta);
      }).catch((e) => setError(e.message));
    }, []);
    const save = React3.useCallback(async (values) => {
      const { data, message } = await api.saveSettings(values);
      setSettings(data.settings);
      setMeta(data.meta);
      return message;
    }, []);
    return /* @__PURE__ */ jsxRuntime.jsx(Ctx.Provider, { value: { settings, meta, error, save }, children });
  }
  function useSettings() {
    const ctx = React3.useContext(Ctx);
    if (!ctx) throw new Error("useSettings outside SettingsProvider");
    return ctx;
  }
  const PER_PAGE = 20;
  function SessionsCard() {
    const { meta } = useSettings();
    const [search, setSearch] = React3.useState("");
    const [query, setQuery] = React3.useState("");
    const [role, setRole] = React3.useState("");
    const [orderby, setOrderby] = React3.useState("last_seen");
    const [page, setPage] = React3.useState(1);
    const [list, setList] = React3.useState(null);
    const [loading, setLoading] = React3.useState(false);
    const [status, setStatus] = React3.useState(null);
    const load = React3.useCallback(() => {
      setLoading(true);
      api.listSessions({ search: query, role, orderby, order: "desc", page, per_page: PER_PAGE }).then(({ data }) => setList(data)).catch((e) => setStatus({ type: "error", text: e.message })).finally(() => setLoading(false));
    }, [query, role, orderby, page]);
    React3.useEffect(load, [load]);
    const run = async (action) => {
      setStatus(null);
      try {
        const { message } = await action();
        setStatus({ type: "success", text: message });
        load();
      } catch (e) {
        setStatus({ type: "error", text: e instanceof ApiError ? e.message : String(e) });
      }
    };
    const endSession = (row) => {
      if (row.is_current && !window.confirm(i18n.__("This is the session you are using right now. You will be logged out. Continue?", "web357-limit-active-logins"))) {
        return;
      }
      run(() => api.endSession(row.user_id, row.id)).then(() => {
        if (row.is_current) window.location.reload();
      });
    };
    const endUser = (identifier, label) => {
      if (window.confirm(i18n.sprintf(i18n.__("Log out every session of %s? Your current session is kept.", "web357-limit-active-logins"), label))) {
        run(() => api.endUser(identifier));
      }
    };
    const endAll = () => {
      if (window.confirm(i18n.__("Log out every user on the site? You stay logged in.", "web357-limit-active-logins"))) {
        run(() => api.endAll());
      }
    };
    const onSearch = (e) => {
      e.preventDefault();
      setPage(1);
      setQuery(search.trim());
    };
    const pages = list ? Math.max(1, Math.ceil(list.total / PER_PAGE)) : 1;
    return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      status && /* @__PURE__ */ jsxRuntime.jsx(Notice, { type: status.type, onDismiss: () => setStatus(null), children: status.text }),
      /* @__PURE__ */ jsxRuntime.jsxs(
        Card,
        {
          id: "sessions",
          title: i18n.__("Active sessions", "web357-limit-active-logins"),
          description: list && i18n.sprintf(
            /* translators: 1: number of sessions, 2: number of users */
            i18n.__("%1$d sessions from %2$d users.", "web357-limit-active-logins"),
            list.total,
            list.users
          ),
          actions: /* @__PURE__ */ jsxRuntime.jsx(Button, { variant: "danger", onClick: endAll, children: i18n.__("Log out all users", "web357-limit-active-logins") }),
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-mb-4 lal-flex lal-flex-wrap lal-items-center lal-gap-3", children: [
              /* @__PURE__ */ jsxRuntime.jsxs("form", { onSubmit: onSearch, className: "lal-flex lal-gap-2", role: "search", children: [
                /* @__PURE__ */ jsxRuntime.jsx("label", { htmlFor: "lal-session-search", className: "screen-reader-text", children: i18n.__("Search by user ID, username or email", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("input", { id: "lal-session-search", type: "search", className: cn(inputCls, "lal-w-72"), value: search, onChange: (e) => setSearch(e.target.value), placeholder: i18n.__("User ID, username or email", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx(Button, { type: "submit", children: i18n.__("Search", "web357-limit-active-logins") })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntime.jsx("label", { htmlFor: "lal-session-role", className: "screen-reader-text", children: i18n.__("Filter by role", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsxs("select", { id: "lal-session-role", className: selectCls, value: role, onChange: (e) => {
                  setRole(e.target.value);
                  setPage(1);
                }, children: [
                  /* @__PURE__ */ jsxRuntime.jsx("option", { value: "", children: i18n.__("All roles", "web357-limit-active-logins") }),
                  meta == null ? void 0 : meta.roles.map((r) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: r.value, children: r.label }, r.value))
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntime.jsx("label", { htmlFor: "lal-session-order", className: "screen-reader-text", children: i18n.__("Sort by", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsxs("select", { id: "lal-session-order", className: selectCls, value: orderby, onChange: (e) => setOrderby(e.target.value), children: [
                  /* @__PURE__ */ jsxRuntime.jsx("option", { value: "last_seen", children: i18n.__("Most recently active", "web357-limit-active-logins") }),
                  /* @__PURE__ */ jsxRuntime.jsx("option", { value: "login", children: i18n.__("Most recent login", "web357-limit-active-logins") })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: tableWrapCls, children: /* @__PURE__ */ jsxRuntime.jsxs("table", { className: tableCls, "aria-busy": loading, children: [
              /* @__PURE__ */ jsxRuntime.jsx("thead", { children: /* @__PURE__ */ jsxRuntime.jsxs("tr", { children: [
                /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", className: thCls, children: i18n.__("User", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", className: thCls, children: i18n.__("Device", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", className: thCls, children: i18n.__("IP address", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", className: thCls, children: i18n.__("Logged in", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", className: thCls, children: i18n.__("Last active", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", className: thCls, children: /* @__PURE__ */ jsxRuntime.jsx("span", { className: "screen-reader-text", children: i18n.__("Actions", "web357-limit-active-logins") }) })
              ] }) }),
              /* @__PURE__ */ jsxRuntime.jsxs("tbody", { children: [
                (list == null ? void 0 : list.items.length) === 0 && /* @__PURE__ */ jsxRuntime.jsx("tr", { children: /* @__PURE__ */ jsxRuntime.jsx("td", { className: tdCls, colSpan: 6, children: i18n.__("No active sessions found.", "web357-limit-active-logins") }) }),
                list == null ? void 0 : list.items.map((row) => /* @__PURE__ */ jsxRuntime.jsxs("tr", { "data-session-id": row.id, children: [
                  /* @__PURE__ */ jsxRuntime.jsx("td", { className: tdCls, children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-flex lal-items-center lal-gap-2", children: [
                    /* @__PURE__ */ jsxRuntime.jsx("img", { src: row.avatar, alt: "", width: 32, height: 32, className: "lal-rounded-full" }),
                    /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
                      /* @__PURE__ */ jsxRuntime.jsx("a", { className: "lal-text-primary lal-no-underline hover:lal-underline", href: `${config.profileUrl}?user_id=${row.user_id}`, children: /* @__PURE__ */ jsxRuntime.jsx("strong", { children: row.user_login }) }),
                      row.is_current && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "lal-ml-1 lal-text-xs lal-text-success", children: [
                        "(",
                        i18n.__("you, this session", "web357-limit-active-logins"),
                        ")"
                      ] }),
                      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "lal-text-xs lal-text-muted-foreground", children: row.email })
                    ] })
                  ] }) }),
                  /* @__PURE__ */ jsxRuntime.jsxs("td", { className: tdCls, children: [
                    row.device,
                    " · ",
                    row.browser,
                    " · ",
                    row.os
                  ] }),
                  /* @__PURE__ */ jsxRuntime.jsx("td", { className: tdCls, children: /* @__PURE__ */ jsxRuntime.jsx("code", { children: row.ip }) }),
                  /* @__PURE__ */ jsxRuntime.jsx("td", { className: tdCls, children: formatTime(row.login) }),
                  /* @__PURE__ */ jsxRuntime.jsx("td", { className: tdCls, title: formatTime(row.last_seen), children: i18n.sprintf(
                    /* translators: %s: time span such as 5m or 2h */
                    i18n.__("%s ago", "web357-limit-active-logins"),
                    relativeTime(row.last_seen)
                  ) }),
                  /* @__PURE__ */ jsxRuntime.jsxs("td", { className: cn(tdCls, "lal-whitespace-nowrap"), children: [
                    /* @__PURE__ */ jsxRuntime.jsx(Button, { onClick: () => endSession(row), children: i18n.__("Log out", "web357-limit-active-logins") }),
                    " ",
                    /* @__PURE__ */ jsxRuntime.jsx(Button, { variant: "link", onClick: () => endUser(String(row.user_id), row.user_login), children: i18n.__("All of this user", "web357-limit-active-logins") })
                  ] })
                ] }, row.id))
              ] })
            ] }) }),
            pages > 1 && /* @__PURE__ */ jsxRuntime.jsxs("nav", { className: "lal-mt-4 lal-flex lal-items-center lal-gap-3 lal-text-sm", "aria-label": i18n.__("Pagination", "web357-limit-active-logins"), children: [
              /* @__PURE__ */ jsxRuntime.jsxs(Button, { disabled: page <= 1, onClick: () => setPage(page - 1), children: [
                "‹ ",
                i18n.__("Previous", "web357-limit-active-logins")
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { children: i18n.sprintf(
                /* translators: 1: current page, 2: total pages */
                i18n.__("Page %1$d of %2$d", "web357-limit-active-logins"),
                page,
                pages
              ) }),
              /* @__PURE__ */ jsxRuntime.jsxs(Button, { disabled: page >= pages, onClick: () => setPage(page + 1), children: [
                i18n.__("Next", "web357-limit-active-logins"),
                " ›"
              ] })
            ] })
          ]
        }
      )
    ] });
  }
  function Dashboard() {
    const { settings } = useSettings();
    const [counts, setCounts] = React3.useState(null);
    React3.useEffect(() => {
      api.listSessions({ per_page: 1 }).then(({ data }) => setCounts({ total: data.total, users: data.users })).catch(() => setCounts(null));
    }, []);
    const modes = {
      block: i18n.__("Block the new login", "web357-limit-active-logins"),
      allow: i18n.__("Allow it and log out the oldest session", "web357-limit-active-logins"),
      logout_all: i18n.__("Allow it and log out all other sessions", "web357-limit-active-logins")
    };
    return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-mb-5 lal-grid lal-grid-cols-1 lal-gap-4 md:lal-grid-cols-3", "data-lal": "stats", children: [
        /* @__PURE__ */ jsxRuntime.jsx(Stat, { label: i18n.__("Active sessions", "web357-limit-active-logins"), value: counts ? String(counts.total) : "…" }),
        /* @__PURE__ */ jsxRuntime.jsx(Stat, { label: i18n.__("Users logged in", "web357-limit-active-logins"), value: counts ? String(counts.users) : "…" }),
        /* @__PURE__ */ jsxRuntime.jsx(Stat, { label: i18n.__("Maximum active logins", "web357-limit-active-logins"), value: String((settings == null ? void 0 : settings.max_active_logins) ?? "") })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(SessionsCard, {}),
      /* @__PURE__ */ jsxRuntime.jsx(Card, { id: "behaviour", title: i18n.__("Current behaviour", "web357-limit-active-logins"), actions: /* @__PURE__ */ jsxRuntime.jsx(Link, { className: buttonClass("secondary"), to: "/settings", children: i18n.__("Change settings", "web357-limit-active-logins") }), children: /* @__PURE__ */ jsxRuntime.jsxs("ul", { className: "lal-m-0 lal-ml-5 lal-list-disc lal-text-sm lal-leading-7", children: [
        /* @__PURE__ */ jsxRuntime.jsx("li", { children: i18n.sprintf(
          /* translators: %d: maximum active logins */
          i18n.__("Each account may be logged in on %d device(s) at the same time.", "web357-limit-active-logins"),
          (settings == null ? void 0 : settings.max_active_logins) ?? 1
        ) }),
        /* @__PURE__ */ jsxRuntime.jsxs("li", { children: [
          i18n.__("When the limit is reached:", "web357-limit-active-logins"),
          " ",
          modes[(settings == null ? void 0 : settings.login_mode) ?? "block"]
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx("li", { children: i18n.sprintf(
          /* translators: %d: minutes */
          i18n.__("Sessions idle for more than %d minutes give their place to a new login.", "web357-limit-active-logins"),
          (settings == null ? void 0 : settings.idle_threshold_minutes) ?? 30
        ) }),
        /* @__PURE__ */ jsxRuntime.jsx("li", { children: (settings == null ? void 0 : settings.exempt_admins) ? i18n.__("Administrators are not limited.", "web357-limit-active-logins") : i18n.__("Administrators are limited too.", "web357-limit-active-logins") })
      ] }) })
    ] });
  }
  function Stat({ label, value }) {
    return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-rounded-lg lal-border lal-bg-card lal-p-4 lal-shadow-card", children: [
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "lal-text-xs lal-font-medium lal-text-muted-foreground", children: label }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "lal-mt-1 lal-text-2xl lal-font-semibold", children: value })
    ] });
  }
  function SubSidebar({ items, basePath, label }) {
    return /* @__PURE__ */ jsxRuntime.jsx(
      "nav",
      {
        "aria-label": label,
        className: "lal-flex lal-w-full lal-shrink-0 lal-gap-1 lal-overflow-x-auto lal-border-b lal-bg-card lal-px-2 lal-py-1.5 lg:lal-w-64 lg:lal-flex-col lg:lal-gap-0.5 lg:lal-overflow-visible lg:lal-border-b-0 lg:lal-border-r lg:lal-bg-sub-sidebar lg:lal-p-3",
        children: items.map((item) => /* @__PURE__ */ jsxRuntime.jsxs(
          NavLink,
          {
            to: `${basePath}/${item.id}`,
            className: ({ isActive }) => cn(
              "lal-flex lal-shrink-0 lal-items-center lal-gap-1.5 lal-whitespace-nowrap lal-rounded-md lal-px-2.5 lal-py-1.5 lal-text-xs lal-font-medium lg:lal-gap-2.5 lg:lal-px-3 lg:lal-py-2 lg:lal-text-sm lal-no-underline lal-transition-colors",
              isActive ? "lal-bg-accent lal-text-accent-foreground" : "lal-text-foreground/70 hover:lal-bg-muted hover:lal-text-foreground"
            ),
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(Icon, { children: item.icon }),
              item.label
            ]
          },
          item.id
        ))
      }
    );
  }
  function useDraft(keys) {
    const { settings, save } = useSettings();
    const pick = () => Object.fromEntries(keys.map((k) => [k, settings == null ? void 0 : settings[k]]));
    const [draft, setDraft] = React3.useState(pick);
    const [status, setStatus] = React3.useState(null);
    const [saving, setSaving] = React3.useState(false);
    React3.useEffect(() => setDraft(pick()), [settings]);
    const dirty = JSON.stringify(draft) !== JSON.stringify(pick());
    const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
    const submit = async () => {
      setSaving(true);
      setStatus(null);
      try {
        setStatus({ type: "success", text: await save(draft) });
      } catch (e) {
        setStatus({ type: "error", text: e instanceof ApiError ? e.message : String(e) });
      } finally {
        setSaving(false);
      }
    };
    return { draft, set, submit, saving, dirty, status, clearStatus: () => setStatus(null) };
  }
  function settingsSections() {
    return [
      {
        id: "general",
        label: i18n.__("General", "web357-limit-active-logins"),
        icon: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "21", x2: "14", y1: "4", y2: "4" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "10", x2: "3", y1: "4", y2: "4" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "21", x2: "12", y1: "12", y2: "12" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "8", x2: "3", y1: "12", y2: "12" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "21", x2: "16", y1: "20", y2: "20" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "12", x2: "3", y1: "20", y2: "20" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "14", x2: "14", y1: "2", y2: "6" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "8", x2: "8", y1: "10", y2: "14" }),
          /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "16", x2: "16", y1: "18", y2: "22" })
        ] })
      },
      {
        id: "ip",
        label: i18n.__("Visitor IP", "web357-limit-active-logins"),
        icon: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "10" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M2 12h20" })
        ] })
      }
    ];
  }
  function SettingsPage() {
    const { section } = useParams();
    const { meta } = useSettings();
    const { draft, set, submit, saving, dirty, status, clearStatus } = useDraft([
      "max_active_logins",
      "login_mode",
      "idle_threshold_minutes",
      "exempt_admins",
      "ip_mode",
      "trusted_proxies",
      "keep_data_on_uninstall"
    ]);
    const sections2 = settingsSections();
    if (!sections2.some((s) => s.id === section)) return /* @__PURE__ */ jsxRuntime.jsx(Navigate, { to: "/settings/general", replace: true });
    const modes = [
      { value: "block", label: i18n.__("Block", "web357-limit-active-logins"), help: i18n.__("Reject the new login and tell the user to log out elsewhere first.", "web357-limit-active-logins") },
      { value: "allow", label: i18n.__("Allow", "web357-limit-active-logins"), help: i18n.__("Accept the new login and log out the oldest session(s).", "web357-limit-active-logins") },
      { value: "logout_all", label: i18n.__("Logout all", "web357-limit-active-logins"), help: i18n.__("Accept the new login and log out every other session.", "web357-limit-active-logins") }
    ];
    const showCloudflareHint = (meta == null ? void 0 : meta.forwardingHeaderPresent) && draft.ip_mode === "direct";
    return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-flex lal-flex-1 lal-flex-col lg:lal-flex-row 2xl:lal-pr-64", children: [
      /* @__PURE__ */ jsxRuntime.jsx(SubSidebar, { items: sections2, basePath: "/settings", label: i18n.__("Settings sections", "web357-limit-active-logins") }),
      /* @__PURE__ */ jsxRuntime.jsxs("form", { id: "lal-settings-form", className: "lal-w-full lal-min-w-0 lal-flex-1 lal-p-4 lg:lal-mx-auto lg:lal-max-w-7xl lg:lal-p-6", onSubmit: (e) => {
        e.preventDefault();
        submit();
      }, children: [
        /* @__PURE__ */ jsxRuntime.jsx(SaveBar, { formId: "lal-settings-form", saving, dirty }),
        status && /* @__PURE__ */ jsxRuntime.jsx(Notice, { type: status.type, onDismiss: clearStatus, children: status.text }),
        section === "general" && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsxs(Card, { id: "limit", title: i18n.__("Login limit", "web357-limit-active-logins"), children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              Field,
              {
                label: i18n.__("Maximum active logins", "web357-limit-active-logins"),
                help: i18n.__("How many devices can be logged in to the same account at the same time (1–2500). Can be changed per user on their profile screen.", "web357-limit-active-logins"),
                render: (id) => /* @__PURE__ */ jsxRuntime.jsx(NumberInput, { id, min: 1, max: 2500, value: draft.max_active_logins, onChange: (v) => set("max_active_logins", v) })
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              Field,
              {
                label: i18n.__("When the limit is reached", "web357-limit-active-logins"),
                render: (id) => /* @__PURE__ */ jsxRuntime.jsxs("fieldset", { id, className: "lal-m-0 lal-border-0 lal-p-0", children: [
                  /* @__PURE__ */ jsxRuntime.jsx("legend", { className: "screen-reader-text", children: i18n.__("When the limit is reached", "web357-limit-active-logins") }),
                  modes.map((m) => /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "lal-mb-2 lal-flex lal-cursor-pointer lal-items-start lal-gap-2 lal-text-sm", children: [
                    /* @__PURE__ */ jsxRuntime.jsx("input", { type: "radio", name: "login_mode", className: "lal-mt-0.5", value: m.value, checked: draft.login_mode === m.value, onChange: () => set("login_mode", m.value) }),
                    /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
                      /* @__PURE__ */ jsxRuntime.jsx("strong", { children: m.label }),
                      " ",
                      /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "lal-text-muted-foreground", children: [
                        "— ",
                        m.help
                      ] })
                    ] })
                  ] }, m.value))
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              Field,
              {
                label: i18n.__("Idle sessions give way after", "web357-limit-active-logins"),
                help: i18n.__("A session unused for this many minutes is ended when a new login needs its place, so a forgotten browser cannot lock anyone out.", "web357-limit-active-logins"),
                render: (id) => /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "lal-inline-flex lal-items-center lal-gap-2 lal-text-sm", children: [
                  /* @__PURE__ */ jsxRuntime.jsx(NumberInput, { id, min: 5, value: draft.idle_threshold_minutes, onChange: (v) => set("idle_threshold_minutes", v) }),
                  i18n.__("minutes", "web357-limit-active-logins")
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              Field,
              {
                label: i18n.__("Exempt administrators", "web357-limit-active-logins"),
                help: i18n.__("Users who can manage options are never limited. Recommended, so you cannot lock yourself out.", "web357-limit-active-logins"),
                render: (id) => /* @__PURE__ */ jsxRuntime.jsx(Toggle, { id, checked: !!draft.exempt_admins, onChange: (v) => set("exempt_admins", v) })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(Card, { id: "uninstall", title: i18n.__("Uninstall", "web357-limit-active-logins"), children: /* @__PURE__ */ jsxRuntime.jsx(
            Field,
            {
              label: i18n.__("Keep data when the plugin is deleted", "web357-limit-active-logins"),
              render: (id) => /* @__PURE__ */ jsxRuntime.jsx(Toggle, { id, checked: !!draft.keep_data_on_uninstall, onChange: (v) => set("keep_data_on_uninstall", v) })
            }
          ) })
        ] }),
        section === "ip" && /* @__PURE__ */ jsxRuntime.jsxs(Card, { id: "ip", title: i18n.__("Visitor IP address", "web357-limit-active-logins"), description: i18n.__("Forwarding headers can be forged by anyone. Only trust them when your site really is behind that proxy.", "web357-limit-active-logins"), children: [
          showCloudflareHint && /* @__PURE__ */ jsxRuntime.jsx(Notice, { type: "warning", children: i18n.__("This request came through a proxy (a forwarding header is present), but the plugin is set to use the direct connection address. If your site is behind Cloudflare or a load balancer, choose the matching option below.", "web357-limit-active-logins") }),
          /* @__PURE__ */ jsxRuntime.jsx(
            Field,
            {
              label: i18n.__("How to detect the IP", "web357-limit-active-logins"),
              help: meta && i18n.sprintf(
                /* translators: %s: IP address */
                i18n.__("Your IP as detected with the saved setting: %s", "web357-limit-active-logins"),
                meta.currentIp
              ),
              render: (id) => /* @__PURE__ */ jsxRuntime.jsxs("select", { id, className: selectCls, value: draft.ip_mode, onChange: (e) => set("ip_mode", e.target.value), children: [
                /* @__PURE__ */ jsxRuntime.jsx("option", { value: "direct", children: i18n.__("Direct connection (REMOTE_ADDR)", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("option", { value: "cloudflare", children: i18n.__("Behind Cloudflare", "web357-limit-active-logins") }),
                /* @__PURE__ */ jsxRuntime.jsx("option", { value: "custom", children: i18n.__("Behind my own proxy / load balancer", "web357-limit-active-logins") })
              ] })
            }
          ),
          draft.ip_mode === "custom" && /* @__PURE__ */ jsxRuntime.jsx(
            Field,
            {
              label: i18n.__("Trusted proxy addresses", "web357-limit-active-logins"),
              help: i18n.__("One IP or CIDR range per line. X-Forwarded-For is only read when the request comes from one of these.", "web357-limit-active-logins"),
              render: (id) => /* @__PURE__ */ jsxRuntime.jsx("textarea", { id, rows: 4, className: `${textareaCls} lal-font-mono`, value: draft.trusted_proxies, onChange: (e) => set("trusted_proxies", e.target.value) })
            }
          )
        ] })
      ] })
    ] });
  }
  const HELP_URL = "https://docs.web357.com/limit-active-logins-wordpress-plugin/intro";
  const SUPPORT_URL = "https://www.web357.com/support";
  const COMPANY_URL = "https://www.web357.com";
  function productName() {
    return i18n.__("Limit Active Logins", "web357-limit-active-logins");
  }
  function sections() {
    return [
      { to: "/", label: i18n.__("Dashboard", "web357-limit-active-logins"), icon: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx("rect", { width: "7", height: "9", x: "3", y: "3", rx: "1" }),
        /* @__PURE__ */ jsxRuntime.jsx("rect", { width: "7", height: "5", x: "14", y: "3", rx: "1" }),
        /* @__PURE__ */ jsxRuntime.jsx("rect", { width: "7", height: "9", x: "14", y: "12", rx: "1" }),
        /* @__PURE__ */ jsxRuntime.jsx("rect", { width: "7", height: "5", x: "3", y: "16", rx: "1" })
      ] }) },
      { to: "/settings", label: i18n.__("Settings", "web357-limit-active-logins"), icon: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M20 7h-9" }),
        /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M14 17H5" }),
        /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "17", cy: "17", r: "3" }),
        /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "7", cy: "7", r: "3" })
      ] }) }
    ];
  }
  const navLinkCls = "lal-inline-flex lal-items-center lal-gap-1.5 lal-text-sm lal-text-nav-foreground/70 lal-no-underline lal-transition-colors hover:lal-text-nav-foreground";
  function ExternalLink({ href, icon, children }) {
    return /* @__PURE__ */ jsxRuntime.jsxs("a", { href, target: "_blank", rel: "noopener noreferrer", className: navLinkCls, children: [
      icon,
      children,
      /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "screen-reader-text", children: [
        " ",
        i18n.__("(opens in a new tab)", "web357-limit-active-logins")
      ] })
    ] });
  }
  function TopNav() {
    return /* @__PURE__ */ jsxRuntime.jsxs("header", { className: "lal-flex lal-flex-wrap lal-items-center lal-gap-x-6 lal-gap-y-1 lal-bg-nav lal-px-3 lal-py-1 lal-text-nav-foreground", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-flex lal-items-center lal-gap-2.5", children: [
        /* @__PURE__ */ jsxRuntime.jsx("a", { href: COMPANY_URL, target: "_blank", rel: "noopener noreferrer", className: "lal-block lal-h-7 lal-w-7 lal-shrink-0 lal-overflow-hidden lal-rounded-full lal-bg-white", title: "Web357", children: /* @__PURE__ */ jsxRuntime.jsx("img", { src: `${config.imagesUrl}web357.png`, alt: "Web357", width: 28, height: 28, className: "lal-block lal-h-7 lal-w-7" }) }),
        /* @__PURE__ */ jsxRuntime.jsxs("h1", { className: "lal-p-0 lal-text-sm lal-font-semibold lal-text-nav-foreground", children: [
          productName(),
          " ",
          /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "lal-font-normal lal-text-nav-foreground/70", children: [
            "v",
            config.version
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("nav", { className: "lal-flex lal-flex-wrap lal-gap-0.5", "aria-label": i18n.__("Limit Active Logins sections", "web357-limit-active-logins"), children: sections().map((item) => /* @__PURE__ */ jsxRuntime.jsxs(
        NavLink,
        {
          to: item.to,
          end: item.to === "/",
          className: ({ isActive }) => cn(
            "lal-inline-flex lal-items-center lal-gap-1.5 lal-rounded-md lal-px-3.5 lal-py-2 lal-text-sm lal-font-medium lal-no-underline lal-transition-colors",
            isActive ? "lal-bg-nav-hover lal-text-nav-foreground" : "lal-text-nav-foreground/70 hover:lal-bg-nav-hover/50 hover:lal-text-nav-foreground"
          ),
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(Icon, { children: item.icon }),
            item.label
          ]
        },
        item.to
      )) }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-ml-auto lal-flex lal-flex-wrap lal-items-center lal-gap-x-5 lal-gap-y-1", children: [
        /* @__PURE__ */ jsxRuntime.jsx(SearchCommand, {}),
        /* @__PURE__ */ jsxRuntime.jsx(ExternalLink, { href: HELP_URL, icon: /* @__PURE__ */ jsxRuntime.jsxs(Icon, { children: [
          /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "10" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M12 17h.01" })
        ] }), children: i18n.__("Help Guides", "web357-limit-active-logins") }),
        /* @__PURE__ */ jsxRuntime.jsx(ExternalLink, { href: SUPPORT_URL, icon: /* @__PURE__ */ jsxRuntime.jsxs(Icon, { children: [
          /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "10" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m4.93 4.93 4.24 4.24" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m14.83 9.17 4.24-4.24" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m14.83 14.83 4.24 4.24" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m9.17 14.83-4.24 4.24" }),
          /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "4" })
        ] }), children: i18n.__("Support", "web357-limit-active-logins") })
      ] })
    ] });
  }
  function Breadcrumb({ setSlot }) {
    const { pathname } = useLocation();
    const all = sections();
    const current = all.find((s) => pathname === s.to || pathname.startsWith(`${s.to}/`)) ?? all[0];
    const sub = current.to === "/settings" ? settingsSections().find((s) => pathname === `/settings/${s.id}`) : void 0;
    return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "lal-flex lal-min-h-[61px] lal-flex-wrap lal-items-center lal-justify-between lal-gap-2 lal-border-b lal-bg-card lal-px-4 lal-py-3 md:lal-px-6", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("nav", { "aria-label": i18n.__("Breadcrumb", "web357-limit-active-logins"), className: "lal-flex lal-items-center lal-gap-2 lal-text-sm", children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "lal-text-muted-foreground", children: productName() }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "lal-text-muted-foreground", "aria-hidden": "true", children: "/" }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: sub ? "lal-text-muted-foreground" : "lal-font-medium", "aria-current": sub ? void 0 : "page", children: current.label }),
        sub && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "lal-text-muted-foreground", "aria-hidden": "true", children: "/" }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "lal-font-medium", "aria-current": "page", children: sub.label })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { ref: setSlot, className: "lal-flex lal-items-center lal-gap-3 empty:lal-hidden" })
    ] });
  }
  function Main({ children }) {
    const { pathname } = useLocation();
    if (pathname.startsWith("/settings")) {
      return /* @__PURE__ */ jsxRuntime.jsx("main", { className: "lal-flex lal-w-full lal-flex-1 lal-flex-col", children });
    }
    return /* @__PURE__ */ jsxRuntime.jsx("main", { className: "lal-mx-auto lal-w-full lal-max-w-7xl lal-p-4 md:lal-p-6", children });
  }
  function Screens() {
    const { settings, error } = useSettings();
    if (error) return /* @__PURE__ */ jsxRuntime.jsx(Notice, { type: "error", children: error });
    if (!settings) return /* @__PURE__ */ jsxRuntime.jsx("p", { "aria-busy": "true", children: i18n.__("Loading…", "web357-limit-active-logins") });
    return /* @__PURE__ */ jsxRuntime.jsxs(Routes, { children: [
      /* @__PURE__ */ jsxRuntime.jsx(Route, { path: "/", element: /* @__PURE__ */ jsxRuntime.jsx(Dashboard, {}) }),
      /* @__PURE__ */ jsxRuntime.jsx(Route, { path: "/settings", element: /* @__PURE__ */ jsxRuntime.jsx(Navigate, { to: "/settings/general", replace: true }) }),
      /* @__PURE__ */ jsxRuntime.jsx(Route, { path: "/settings/:section", element: /* @__PURE__ */ jsxRuntime.jsx(SettingsPage, {}) }),
      /* @__PURE__ */ jsxRuntime.jsx(Route, { path: "*", element: /* @__PURE__ */ jsxRuntime.jsx(Navigate, { to: "/", replace: true }) })
    ] });
  }
  function App() {
    const [slot, setSlot] = React3.useState(null);
    return /* @__PURE__ */ jsxRuntime.jsx(HashRouter, { children: /* @__PURE__ */ jsxRuntime.jsx(SettingsProvider, { children: /* @__PURE__ */ jsxRuntime.jsxs(ActionSlot.Provider, { value: slot, children: [
      /* @__PURE__ */ jsxRuntime.jsx(TopNav, {}),
      /* @__PURE__ */ jsxRuntime.jsx(Breadcrumb, { setSlot }),
      /* @__PURE__ */ jsxRuntime.jsx(Main, { children: /* @__PURE__ */ jsxRuntime.jsx(Screens, {}) })
    ] }) }) });
  }
  const root = document.getElementById("web357-lal-root");
  if (root && window.web357LimitActiveLogins) {
    client.createRoot(root).render(/* @__PURE__ */ jsxRuntime.jsx(App, {}));
  }
})(ReactJSXRuntime, ReactDOM, wp.i18n, React, ReactDOM);

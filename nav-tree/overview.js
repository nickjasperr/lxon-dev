// Pages with children cannot have sections, it would be impossible
// to represent those sections as well as child pages all at once in the UI.
//
// Arrays are dead ends (pages without children):
//   [ {meta}, ["Section title", "header-id"], ... ]
// Objects are parent paths (pages with children).
//
// _url: path to the file
// _nav: nav box tree element name
// _tab: what you see as the page tab's title
// _max: title at the top of the page
// _min: title in the path in the top bar on mobile

window.navTree = window.navTree ?? {};

window.navTree.Overview = [
	{
		_url: "",
		_nav: "Overview",
		_tab: null, // <- null because it gets set through code
		_max: "Documentation",
		_min: "Documentation"
	},
	["Introduction", "intro"],
	["Pros & Cons", "pros-cons"],
	["Analogy", "analogy"],
	["Supported Containers", "containers"],
	["Supported Keys", "keys"],
	["Supported Values", "values"],
	["Supported Features", "features"]
];
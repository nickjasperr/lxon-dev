// See nav-tree-overview.js for the structure of this file.

window.navTree = window.navTree ?? {};

window.navTree.Features = {
	_url: "/features",
	_nav: "Features",
	_tab: "Features",
	_max: "Features",
	_min: "Feat",
	Comments: [
		{
			_url: "/comments",
			_nav: "Comments",
			_tab: "Comments",
			_max: "Comments",
			_min: "Comments"
		},
		["Justification", "why"],
		["Syntax", "syntax"],
		["Usage", "usage"]
	],
	Escape: [
		{
			_url: "/escape",
			_nav: "Escape Sequences",
			_tab: "Escape Sequences",
			_max: "Escape Sequences",
			_min: "Escape"
		},
		["Justification", "why"],
		["Syntax", "syntax"],
		["Supported Characters", "characters"],
		["Supported Environments", "environments"],
		["Usage", "usage"]
	]
};
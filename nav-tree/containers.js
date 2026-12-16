// See nav-tree-overview.js for the structure of this file.

window.navTree = window.navTree ?? {};

window.navTree.Containers = {
	_url: "/containers",
	_nav: "Containers",
	_tab: "Containers",
	_max: "Containers",
	_min: "Containers",
	Root: [
		{
			_url: "/root",
			_nav: "Root",
			_tab: "Root Containers",
			_max: "Root Container",
			_min: "Root"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Usage (Object)", "object"],
		["Usage (Array)", "array"],
		["Usage (Map)", "map"],
		["Usage (Set)", "set"],
		["Usage (Vector)", "vector"]
	],
	Object: [
		{
			_url: "/object",
			_nav: "Object",
			_tab: "Objects",
			_max: "Object",
			_min: "Obj"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Multiline", "multiline"],
		["Termination", "termination"],
		["Empty Objects", "empty"],
		["Usage", "usage"]
	],
	Array: [
		{
			_url: "/array",
			_nav: "Array",
			_tab: "Arrays",
			_max: "Array",
			_min: "Array"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Multiline", "multiline"],
		["Termination", "termination"],
		["Empty Arrays", "empty"],
		["Usage", "usage"]
	],
	Map: [
		{
			_url: "/map",
			_nav: "Map",
			_tab: "Maps",
			_max: "Map",
			_min: "Map"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Multiline", "multiline"],
		["Termination", "termination"],
		["Empty Maps", "empty"],
		["Usage", "usage"]
	],
	Set: [
		{
			_url: "/set",
			_nav: "Set",
			_tab: "Sets",
			_max: "Set",
			_min: "Set"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Multiline", "multiline"],
		["Termination", "termination"],
		["Empty Maps", "empty"],
		["Usage", "usage"]
	],
	Vector: [
		{
			_url: "/vector",
			_nav: "Vector",
			_tab: "Vectors",
			_max: "Vector",
			_min: "Vect"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Multiline", "multiline"],
		["Termination", "termination"],
		["Empty Doodads", "empty"],
		["Standards", "standards"],
		["Usage", "usage"]
	]
};
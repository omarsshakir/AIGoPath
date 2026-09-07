/* ============================================================
   AlgoPath — Exam Hall: QUESTION DATA
   ------------------------------------------------------------
   Fifty questions on classes, dunder methods and the Python
   data model. Each one ships a complete, runnable program plus
   a multiple-choice or true/false question about it.

   Every snippet here was executed on CPython 3.11 before this
   file was written, and the option marked correct was checked
   against the real stdout character for character. The
   behavioural questions carry assertion snippets that were run
   the same way. Nothing below is hand-graded.

   Loaded before exam.js, which renders it and runs the code
   through a real Pyodide interpreter in the browser.

   Fields:
     id           1-50, also the sidebar order
     title        short name for the sidebar
     difficulty   Beginner | Intermediate | Advanced
     concepts     chips shown under the description
     description  what to look at before answering
     code         the program (editable and runnable)
     question     the prompt
     type         "mcq" (4 options) | "truefalse" (2)
     codeOptions  render the options in monospace (output prediction)
     options      the answer choices
     answer       index of the correct option
     explanation  shown after answering, right or wrong
   ============================================================ */
window.EXAM_QUESTIONS =
[
  {
    "id": 1,
    "title": "A class is a blueprint",
    "difficulty": "Beginner",
    "concepts": [
      "Classes",
      "Methods",
      "self"
    ],
    "description": "A minimal class with one method. Run it, then predict what it prints.",
    "code": "class Greeter:\n    def __init__(self, name):\n        self.name = name\n\n    def greet(self):\n        return \"Hello, \" + self.name\n\ng = Greeter(\"Omar\")\nprint(g.greet())\nprint(type(g).__name__)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Hello, Omar\nGreeter",
      "Hello, name\nGreeter",
      "Hello, Omar\nGreeter object",
      "Greeter\nHello, Omar"
    ],
    "answer": 0,
    "explanation": "greet() builds the string from self.name, which __init__ set to \"Omar\". type(g) is the class object Greeter, and .__name__ gives its bare name as a string — so the second line is just Greeter."
  },
  {
    "id": 2,
    "title": "Two instances, two sets of data",
    "difficulty": "Beginner",
    "concepts": [
      "Objects / Instances",
      "Instance attributes"
    ],
    "description": "Two objects are built from the same class. Try changing one and re-running to see whether the other follows.",
    "code": "class Counter:\n    def __init__(self):\n        self.count = 0\n\n    def click(self):\n        self.count += 1\n\na = Counter()\nb = Counter()\na.click()\na.click()\nb.click()\nprint(a.count, b.count)",
    "question": "True or false: after this runs, a.count and b.count hold the same value.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "explanation": "Each call to Counter() creates a separate object with its own __dict__. self.count belongs to that one instance, so clicking a twice and b once leaves them at 2 and 1. Instance attributes are never shared."
  },
  {
    "id": 3,
    "title": "The mutable default trap",
    "difficulty": "Advanced",
    "concepts": [
      "__init__()",
      "Mutable defaults",
      "Instance attributes"
    ],
    "description": "A classic bug. Two carts are created, one item is added to each. Run it before answering.",
    "code": "class Cart:\n    def __init__(self, items=[]):\n        self.items = items\n\n    def add(self, thing):\n        self.items.append(thing)\n\na = Cart()\nb = Cart()\na.add(\"apple\")\nb.add(\"bread\")\nprint(a.items)\nprint(b.items)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "['apple']\n['bread']",
      "['apple']\n['apple', 'bread']",
      "['apple', 'bread']\n['apple', 'bread']",
      "[]\n[]"
    ],
    "answer": 2,
    "explanation": "The default [] is evaluated ONCE, when the def line runs — not on each call. Every Cart built without an argument therefore shares that same list object. The fix is items=None plus 'self.items = [] if items is None else items'."
  },
  {
    "id": 4,
    "title": "Class attribute vs instance attribute",
    "difficulty": "Intermediate",
    "concepts": [
      "Classes",
      "Class attributes",
      "Attribute lookup"
    ],
    "description": "species lives on the class; name lives on each instance. Watch what assigning to one of them does.",
    "code": "class Dog:\n    species = \"Canis familiaris\"\n\n    def __init__(self, name):\n        self.name = name\n\na = Dog(\"Rex\")\nb = Dog(\"Luna\")\na.species = \"Good boy\"\nprint(a.species)\nprint(b.species)\nprint(Dog.species)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Good boy\nGood boy\nGood boy",
      "Canis familiaris\nCanis familiaris\nCanis familiaris",
      "Good boy\nCanis familiaris\nGood boy",
      "Good boy\nCanis familiaris\nCanis familiaris"
    ],
    "answer": 3,
    "explanation": "Assigning a.species does not change the class attribute — it creates a NEW instance attribute on a that shadows it. b and Dog still see the original. Reading falls back to the class; writing always lands on the instance."
  },
  {
    "id": 5,
    "title": "__new__ runs before __init__",
    "difficulty": "Advanced",
    "concepts": [
      "__new__()",
      "__init__()",
      "__new__ vs __init__",
      "Object construction"
    ],
    "description": "Both construction hooks print as they run. Predict the order.",
    "code": "class Widget:\n    def __new__(cls, *args):\n        print(\"__new__ called\")\n        return super().__new__(cls)\n\n    def __init__(self, size):\n        print(\"__init__ called\")\n        self.size = size\n\nw = Widget(10)\nprint(w.size)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "__new__ called\n__init__ called\n10",
      "__init__ called\n10",
      "__init__ called\n__new__ called\n10",
      "__new__ called\n10"
    ],
    "answer": 0,
    "explanation": "__new__ allocates and returns the object; __init__ then fills it in. Construction is always __new__ first, __init__ second — and __init__ only runs at all because __new__ returned an instance of cls."
  },
  {
    "id": 6,
    "title": "Where instance data actually lives",
    "difficulty": "Intermediate",
    "concepts": [
      "__dict__",
      "Instance attributes"
    ],
    "description": "__dict__ is the plain dictionary behind every ordinary object. Try adding an attribute and re-running.",
    "code": "class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\np = Point(1, 2)\nprint(p.__dict__)\np.z = 3\nprint(p.__dict__)\nprint(sorted(p.__dict__.keys()))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "{'x': 1, 'y': 2}\n{'x': 1, 'y': 2}\n['x', 'y']",
      "{'x': 1, 'y': 2}\n{'x': 1, 'y': 2, 'z': 3}\n['x', 'y', 'z']",
      "{'x': 1, 'y': 2, 'z': 3}\n{'x': 1, 'y': 2, 'z': 3}\n['x', 'y', 'z']",
      "{}\n{'z': 3}\n['z']"
    ],
    "answer": 1,
    "explanation": "Attributes assigned through self land in the instance's __dict__, and Python lets you add more at any time. That dictionary is exactly what attribute lookup searches first, before falling back to the class."
  },
  {
    "id": 7,
    "title": "__slots__ closes the door",
    "difficulty": "Advanced",
    "concepts": [
      "__slots__",
      "Attribute assignment",
      "AttributeError"
    ],
    "description": "__slots__ replaces the per-instance dictionary with a fixed set of fields. Run it and read the error carefully.",
    "code": "class Point:\n    __slots__ = (\"x\", \"y\")\n\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\np = Point(1, 2)\nprint(p.x, p.y)\n\ntry:\n    p.z = 3\nexcept AttributeError as e:\n    print(\"AttributeError:\", e)",
    "question": "True or false: a class defining __slots__ can still have brand-new attributes added to an instance at runtime.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "explanation": "False. __slots__ replaces the per-instance __dict__ with a fixed set of descriptors, so any attribute outside the declared list raises AttributeError. That saves memory across many small objects — the closed door is the side effect."
  },
  {
    "id": 8,
    "title": "print() reaches for __str__",
    "difficulty": "Beginner",
    "concepts": [
      "__str__()",
      "Representation"
    ],
    "description": "The friendly, human-facing text. Try deleting the __str__ method and re-running to see the difference.",
    "code": "class Money:\n    def __init__(self, amount):\n        self.amount = amount\n\n    def __str__(self):\n        return f\"${self.amount:.2f}\"\n\nm = Money(7.5)\nprint(m)\nprint(str(m))\nprint(f\"Total: {m}\")",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "$7.50\n$7.50\nTotal: Money",
      "$7.5\n$7.5\nTotal: $7.5",
      "7.5\n7.5\nTotal: 7.5",
      "$7.50\n$7.50\nTotal: $7.50"
    ],
    "answer": 3,
    "explanation": "print(), str() and an f-string's default conversion all call __str__. The :.2f inside the method forces two decimal places, so 7.5 becomes $7.50 every time."
  },
  {
    "id": 9,
    "title": "A list shows you __repr__",
    "difficulty": "Intermediate",
    "concepts": [
      "__repr__()",
      "__str__()",
      "Collections"
    ],
    "description": "The same object printed on its own and inside a list. The two lines differ — work out why.",
    "code": "class Tag:\n    def __init__(self, label):\n        self.label = label\n\n    def __str__(self):\n        return self.label.upper()\n\n    def __repr__(self):\n        return f\"Tag({self.label!r})\"\n\nt = Tag(\"python\")\nprint(t)\nprint([t])\nprint(f\"{t} / {t!r}\")",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "PYTHON\n[Tag('python')]\nPYTHON / Tag('python')",
      "PYTHON\n[PYTHON]\nPYTHON / PYTHON",
      "Tag('python')\n[Tag('python')]\nPYTHON / Tag('python')",
      "PYTHON\n[Tag(python)]\nPYTHON / Tag(python)"
    ],
    "answer": 0,
    "explanation": "A container never calls __str__ on its items — printing a list calls repr() on each element, so you see Tag('python'). The !r conversion in the f-string forces __repr__ too. This is exactly why every class should define __repr__."
  },
  {
    "id": 10,
    "title": "Abstract base classes enforce a contract",
    "difficulty": "Advanced",
    "concepts": [
      "Abstract Base Classes",
      "Metaclasses",
      "__init_subclass__()",
      "Polymorphism",
      "abc"
    ],
    "description": "Two ways to police subclasses at once: ABCMeta (a metaclass) refuses incomplete ones, and __init_subclass__ notices every new one.",
    "code": "from abc import ABC, abstractmethod\n\nclass Exporter(ABC):\n    registry = []\n\n    def __init_subclass__(cls, **kw):\n        super().__init_subclass__(**kw)\n        Exporter.registry.append(cls.__name__)\n\n    @abstractmethod\n    def export(self, rows):\n        ...\n\nclass CsvExporter(Exporter):\n    def export(self, rows):\n        return \",\".join(rows)\n\nclass BrokenExporter(Exporter):\n    pass\n\nprint(type(Exporter).__name__)\nprint(Exporter.registry)\nprint(CsvExporter().export([\"a\", \"b\"]))\n\ntry:\n    BrokenExporter()\nexcept TypeError as e:\n    print(\"TypeError:\", str(e)[:32])",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "type\n['CsvExporter', 'BrokenExporter']\na,b\nTypeError: Can't instantiate abstract class",
      "ABCMeta\n['CsvExporter', 'BrokenExporter']\na,b\nTypeError: Can't instantiate abstract class",
      "ABCMeta\n[]\na,b\n<BrokenExporter object>",
      "ABCMeta\n['CsvExporter']\na,b\nTypeError: Can't instantiate abstract class"
    ],
    "answer": 1,
    "explanation": "type(Exporter) is ABCMeta — a metaclass, the class that builds classes — and it is what refuses to instantiate a subclass still carrying an unimplemented @abstractmethod. __init_subclass__ fires when each subclass is DEFINED, so both names are registered, including the broken one that can never be instantiated."
  },
  {
    "id": 11,
    "title": "__format__ and the format spec",
    "difficulty": "Advanced",
    "concepts": [
      "__format__()",
      "f-strings",
      "Representation"
    ],
    "description": "Everything after the colon in an f-string is handed to __format__ as a string. Run it to see.",
    "code": "class Temp:\n    def __init__(self, c):\n        self.c = c\n\n    def __format__(self, spec):\n        if spec == \"f\":\n            return f\"{self.c * 9 / 5 + 32:.1f}F\"\n        if spec == \"c\" or spec == \"\":\n            return f\"{self.c:.1f}C\"\n        return f\"<bad spec {spec!r}>\"\n\nt = Temp(100)\nprint(f\"{t}\")\nprint(f\"{t:c}\")\nprint(f\"{t:f}\")\nprint(f\"{t:x}\")",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "100.0C\n100.0C\n212.0F\n100.0C",
      "100C\n100C\n212F\n<bad spec x>",
      "100.0C\n100.0C\n212.0F\n<bad spec 'x'>",
      "Temp\nTemp\nTemp\nTemp"
    ],
    "answer": 2,
    "explanation": "f\"{t:f}\" calls t.__format__(\"f\"). An empty spec means f\"{t}\" — which is why the first two lines match. format() is the hook that lets a type define its own mini format language, exactly as datetime does."
  },
  {
    "id": 12,
    "title": "__bytes__ and the bytes() builtin",
    "difficulty": "Advanced",
    "concepts": [
      "__bytes__()",
      "Representation",
      "Protocols"
    ],
    "description": "bytes(obj) looks for __bytes__ the same way str(obj) looks for __str__.",
    "code": "class Packet:\n    def __init__(self, payload):\n        self.payload = payload\n\n    def __bytes__(self):\n        return self.payload.encode(\"utf-8\")\n\np = Packet(\"hi\")\nb = bytes(p)\nprint(b)\nprint(len(b))\nprint(list(b))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "'hi'\n2\n['h', 'i']",
      "b'hi'\n4\n[104, 105]",
      "b'hi'\n2\n[105, 104]",
      "b'hi'\n2\n[104, 105]"
    ],
    "answer": 3,
    "explanation": "bytes(p) dispatches to Packet.__bytes__, which encodes the string to UTF-8. Iterating a bytes object yields integers, not characters — h is 104 and i is 105."
  },
  {
    "id": 13,
    "title": "__str__ vs __repr__, side by side",
    "difficulty": "Intermediate",
    "concepts": [
      "__str__ vs __repr__",
      "Important Distinction"
    ],
    "description": "One object, two representations, four different call sites.",
    "code": "class User:\n    def __init__(self, name):\n        self.name = name\n\n    def __str__(self):\n        return f\"user {self.name}\"\n\n    def __repr__(self):\n        return f\"User({self.name!r})\"\n\nu = User(\"lina\")\nprint(str(u))\nprint(repr(u))\nprint([u, u])\nprint(\"{} | {!r}\".format(u, u))",
    "question": "Which statement is true about the four lines this prints?",
    "type": "mcq",
    "codeOptions": false,
    "options": [
      "Line 1 uses __str__; lines 2 and 3 use __repr__; line 4 uses both.",
      "All four lines use __repr__, because __repr__ always wins when both exist.",
      "All four lines use __str__, because print() was used every time.",
      "Lines 1 and 2 use __str__; lines 3 and 4 use __repr__."
    ],
    "answer": 0,
    "explanation": "str() takes __str__; repr() takes __repr__; a list reprs its items; and \"{}\" uses __str__ while \"{!r}\" forces __repr__. Neither method 'wins' — the call site decides which one is asked for."
  },
  {
    "id": 14,
    "title": "Teaching + to your own class",
    "difficulty": "Beginner",
    "concepts": [
      "Operator Overloading",
      "__add__()"
    ],
    "description": "a + b becomes a.__add__(b). Try deleting __add__ and re-running to see the TypeError it prevents.",
    "code": "class Vector:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __add__(self, other):\n        return Vector(self.x + other.x, self.y + other.y)\n\n    def __repr__(self):\n        return f\"Vector({self.x}, {self.y})\"\n\nprint(Vector(1, 2) + Vector(3, 4))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Vector(3, 8)",
      "Vector(4, 6)",
      "TypeError",
      "Vector(1, 2)Vector(3, 4)"
    ],
    "answer": 1,
    "explanation": "Python rewrites a + b as a.__add__(b). The method builds and returns a brand new Vector holding 1+3 and 2+4 — it does not modify either operand, which is what a well-behaved __add__ should do."
  },
  {
    "id": 15,
    "title": "A full set of arithmetic, including @",
    "difficulty": "Intermediate",
    "concepts": [
      "Arithmetic Operators",
      "__sub__()",
      "__mul__()",
      "__truediv__()",
      "__matmul__()"
    ],
    "description": "Five operators on one small type — including @, the matrix-multiplication operator added in Python 3.5.",
    "code": "class Money:\n    def __init__(self, cents):\n        self.cents = cents\n\n    def __add__(self, o):     return Money(self.cents + o.cents)\n    def __sub__(self, o):     return Money(self.cents - o.cents)\n    def __mul__(self, n):     return Money(self.cents * n)\n    def __truediv__(self, n): return Money(self.cents // n)\n    def __matmul__(self, o):  return Money(self.cents * o.cents // 100)\n\n    def __str__(self):\n        return f\"{self.cents / 100:.2f}\"\n\na = Money(1000)\nb = Money(250)\nprint(a + b)\nprint(a - b)\nprint(a / 4)\nprint(a @ b)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "12.50\n7.50\n2.50\n12.50",
      "12.50\n7.50\n2.50\n2500.00",
      "12.50\n7.50\n2.50\n25.00",
      "1250\n750\n250\n2500"
    ],
    "answer": 2,
    "explanation": "Each operator has its own hook: + __add__, - __sub__, / __truediv__ and @ __matmul__. a @ b computes 1000*250//100 = 2500 cents, which __str__ renders as 25.00. @ exists purely so numeric libraries can spell matrix multiplication readably."
  },
  {
    "id": 16,
    "title": "__eq__ changes what == means",
    "difficulty": "Beginner",
    "concepts": [
      "Comparison Operators",
      "__eq__()",
      "== vs is"
    ],
    "description": "Two distinct objects holding the same data. Run it and watch == and is disagree.",
    "code": "class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __eq__(self, other):\n        return (self.x, self.y) == (other.x, other.y)\n\na = Point(1, 2)\nb = Point(1, 2)\nprint(a == b)\nprint(a is b)\nprint(a != b)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "True\nFalse\nTrue",
      "False\nFalse\nTrue",
      "True\nTrue\nFalse",
      "True\nFalse\nFalse"
    ],
    "answer": 3,
    "explanation": "== asks __eq__, which compares the coordinates, so it is True. `is` asks whether they are the same object in memory — two separate Point() calls, so False. And != is derived from __eq__ automatically, so it is False."
  },
  {
    "id": 17,
    "title": "__lt__ makes a class sortable",
    "difficulty": "Intermediate",
    "concepts": [
      "Comparison Operators",
      "__lt__()",
      "sorted()"
    ],
    "description": "sorted() needs only one comparison method. Run it, then try removing __lt__.",
    "code": "class Card:\n    def __init__(self, name, rank):\n        self.name = name\n        self.rank = rank\n\n    def __lt__(self, other):\n        return self.rank < other.rank\n\n    def __repr__(self):\n        return self.name\n\nhand = [Card(\"King\", 13), Card(\"Two\", 2), Card(\"Ace\", 14), Card(\"Ten\", 10)]\nprint(sorted(hand))\nprint(max(hand))\nprint(Card(\"Two\", 2) < Card(\"Ace\", 14))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "[Two, Ten, King, Ace]\nAce\nTrue",
      "[Ace, King, Ten, Two]\nAce\nTrue",
      "[King, Two, Ace, Ten]\nAce\nFalse",
      "[Two, Ten, King, Ace]\nTwo\nTrue"
    ],
    "answer": 0,
    "explanation": "sorted() and max() are both built on <, so defining __lt__ alone is enough for either. The list comes back ordered by rank, and max() finds the Ace at rank 14."
  },
  {
    "id": 18,
    "title": "Unary minus is its own method",
    "difficulty": "Intermediate",
    "concepts": [
      "Unary Operators",
      "__neg__()",
      "__abs__()"
    ],
    "description": "-obj and abs(obj) are not arithmetic between two values — they have their own hooks.",
    "code": "class Temp:\n    def __init__(self, c):\n        self.c = c\n\n    def __neg__(self):\n        return Temp(-self.c)\n\n    def __abs__(self):\n        return Temp(abs(self.c))\n\n    def __repr__(self):\n        return f\"Temp({self.c})\"\n\nt = Temp(-8)\nprint(-t)\nprint(abs(t))\nprint(-abs(t))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Temp(-8)\nTemp(8)\nTemp(-8)",
      "Temp(8)\nTemp(8)\nTemp(-8)",
      "Temp(8)\nTemp(8)\nTemp(8)",
      "Temp(8)\nTemp(-8)\nTemp(8)"
    ],
    "answer": 1,
    "explanation": "-t calls __neg__ on -8 giving Temp(8). abs(t) calls __abs__ giving Temp(8). The last line applies abs first, then negation, so Temp(8) becomes Temp(-8)."
  },
  {
    "id": 19,
    "title": "When the left operand doesn't know how",
    "difficulty": "Advanced",
    "concepts": [
      "Reflected Operators",
      "__radd__()",
      "Operator dispatch"
    ],
    "description": "3 * obj — the int has no idea what obj is. Watch which method runs.",
    "code": "class Repeat:\n    def __init__(self, text):\n        self.text = text\n\n    def __mul__(self, n):\n        print(\"__mul__ ran\")\n        return Repeat(self.text * n)\n\n    def __rmul__(self, n):\n        print(\"__rmul__ ran\")\n        return self.__mul__(n)\n\n    def __repr__(self):\n        return f\"Repeat({self.text!r})\"\n\nprint(Repeat(\"ab\") * 2)\nprint(3 * Repeat(\"x\"))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "__mul__ ran\nRepeat('abab')\n__mul__ ran\nRepeat('xxx')",
      "TypeError: unsupported operand type(s)",
      "__mul__ ran\nRepeat('abab')\n__rmul__ ran\n__mul__ ran\nRepeat('xxx')",
      "__mul__ ran\nRepeat('abab')\n__rmul__ ran\nRepeat('xxx')"
    ],
    "answer": 2,
    "explanation": "For 3 * obj Python first asks int.__mul__(Repeat), which returns NotImplemented, so it falls back to the reflected method Repeat.__rmul__(3). That method then calls __mul__ itself, which is why both messages print."
  },
  {
    "id": 20,
    "title": "+= is not always the same as +",
    "difficulty": "Advanced",
    "concepts": [
      "In-place Operators",
      "__iadd__()",
      "Mutation"
    ],
    "description": "This __iadd__ mutates and returns self. Note what happens to the second name.",
    "code": "class Bag:\n    def __init__(self, items):\n        self.items = list(items)\n\n    def __iadd__(self, other):\n        self.items.append(other)\n        return self\n\n    def __repr__(self):\n        return f\"Bag({self.items})\"\n\na = Bag([\"x\"])\nb = a\na += \"y\"\nprint(a)\nprint(b)\nprint(a is b)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Bag(['x'])\nBag(['x'])\nTrue",
      "Bag(['x', 'y'])\nBag(['x'])\nTrue",
      "Bag(['x', 'y'])\nBag(['x'])\nFalse",
      "Bag(['x', 'y'])\nBag(['x', 'y'])\nTrue"
    ],
    "answer": 3,
    "explanation": "__iadd__ modified the object in place and returned the very same object, so a and b still point at it and both show the new item. Had __iadd__ been missing, Python would have fallen back to __add__ and rebound a to a NEW object, leaving b unchanged."
  },
  {
    "id": 21,
    "title": "Returning NotImplemented",
    "difficulty": "Advanced",
    "concepts": [
      "NotImplemented",
      "Operator dispatch",
      "TypeError"
    ],
    "description": "The class refuses to add anything that is not a Length. Run it and read the final line.",
    "code": "class Length:\n    def __init__(self, m):\n        self.m = m\n\n    def __add__(self, other):\n        if not isinstance(other, Length):\n            return NotImplemented\n        return Length(self.m + other.m)\n\n    def __repr__(self):\n        return f\"Length({self.m})\"\n\nprint(Length(2) + Length(3))\n\ntry:\n    Length(2) + 5\nexcept TypeError as e:\n    print(\"TypeError:\", e)",
    "question": "True or false: returning NotImplemented from __add__ immediately raises a TypeError, without Python trying anything else first.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "explanation": "False. NotImplemented is a signal, not an error. Python takes it to mean 'I can't handle this', then tries the reflected method on the other operand — and only when that also declines does it raise TypeError. Raising TypeError yourself would break that fallback chain."
  },
  {
    "id": 22,
    "title": "@total_ordering fills in the rest",
    "difficulty": "Advanced",
    "concepts": [
      "@total_ordering",
      "Comparison Operators",
      "functools"
    ],
    "description": "Only __eq__ and __lt__ are written here. Run it and see which comparisons still work.",
    "code": "from functools import total_ordering\n\n@total_ordering\nclass Version:\n    def __init__(self, major, minor):\n        self.major = major\n        self.minor = minor\n\n    def __eq__(self, o):\n        return (self.major, self.minor) == (o.major, o.minor)\n\n    def __lt__(self, o):\n        return (self.major, self.minor) < (o.major, o.minor)\n\na = Version(1, 4)\nb = Version(1, 10)\nprint(a < b, a <= b)\nprint(a > b, a >= b)\nprint(a == Version(1, 4))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "False False\nTrue True\nTrue",
      "True True\nFalse False\nTrue",
      "True True\nTrue True\nTrue",
      "TypeError: '>' not supported"
    ],
    "answer": 1,
    "explanation": "@total_ordering derives >, >= and <= from the __eq__ and __lt__ you supplied. Version(1,4) < Version(1,10) because tuple comparison compares 4 < 10 numerically — not as text, where '10' would sort before '4'."
  },
  {
    "id": 23,
    "title": "__bool__ decides truthiness",
    "difficulty": "Intermediate",
    "concepts": [
      "__bool__()",
      "Truth-value testing"
    ],
    "description": "An account with zero balance is treated as falsy. Try changing the balance and re-running.",
    "code": "class Account:\n    def __init__(self, balance):\n        self.balance = balance\n\n    def __bool__(self):\n        return self.balance > 0\n\nempty = Account(0)\nfunded = Account(50)\n\nprint(bool(empty), bool(funded))\nif not empty:\n    print(\"empty account\")\nprint([a.balance for a in (empty, funded) if a])",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "False True\nempty account\n[0, 50]",
      "False True\n[0, 50]",
      "False True\nempty account\n[50]",
      "True True\n[0, 50]"
    ],
    "answer": 2,
    "explanation": "Every truth test — bool(), if, not, and a comprehension's filter — routes through __bool__. The zero-balance account is falsy, so it fails the `if a` filter and only 50 survives."
  },
  {
    "id": 24,
    "title": "No __bool__? Python asks __len__",
    "difficulty": "Advanced",
    "concepts": [
      "__bool__()",
      "__len__()",
      "Fallback behaviour"
    ],
    "description": "This class has no __bool__ at all. Predict what the truth tests do.",
    "code": "class Playlist:\n    def __init__(self, songs):\n        self.songs = list(songs)\n\n    def __len__(self):\n        return len(self.songs)\n\nempty = Playlist([])\nfull = Playlist([\"a\", \"b\"])\n\nprint(bool(empty), bool(full))\nprint(len(empty), len(full))\nif full:\n    print(\"has songs\")",
    "question": "True or false: with no __bool__ defined, every instance of this class is considered True regardless of its length.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "explanation": "False. The truth protocol tries __bool__ first, then __len__, and only calls the object True if neither exists. Here __len__ exists, so an empty Playlist is falsy. That single rule is why empty lists, strings, dicts and sets are all falsy without defining __bool__."
  },
  {
    "id": 25,
    "title": "__len__ and the len() builtin",
    "difficulty": "Beginner",
    "concepts": [
      "__len__()",
      "Container Protocols"
    ],
    "description": "len(obj) is a straight call to obj.__len__(). Try returning a string from it and see what happens.",
    "code": "class Deck:\n    def __init__(self, n):\n        self.cards = list(range(n))\n\n    def __len__(self):\n        return len(self.cards)\n\nd = Deck(5)\nprint(len(d))\nd.cards.append(99)\nprint(len(d))\nprint(len(Deck(0)))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "5\n6\n0",
      "4\n5\n0",
      "5\n6\n1",
      "5\n5\n0"
    ],
    "answer": 0,
    "explanation": "len() delegates straight to __len__, which here reports the length of the underlying list — so it tracks the list as it changes. __len__ must return a non-negative int; returning anything else raises TypeError."
  },
  {
    "id": 26,
    "title": "@dataclass writes the boilerplate",
    "difficulty": "Intermediate",
    "concepts": [
      "@dataclass",
      "__init__()",
      "__repr__()",
      "__eq__()"
    ],
    "description": "One decorator, and three dunder methods appear. Try deleting @dataclass and re-running.",
    "code": "from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int = 0\n\na = Point(1, 2)\nb = Point(1, 2)\nprint(a)\nprint(a == b)\nprint(Point(5))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Point(x=1, y=2)\nFalse\nPoint(x=5, y=0)",
      "Point(x=1, y=2)\nTrue\nPoint(x=5, y=0)",
      "<Point object>\nTrue\n<Point object>",
      "Point(1, 2)\nFalse\nPoint(5, 0)"
    ],
    "answer": 1,
    "explanation": "@dataclass generates __init__, __repr__ and __eq__ from the annotated fields. The generated __repr__ uses keyword form, __eq__ compares field-by-field (so two equal Points are ==), and y=0 supplies a default."
  },
  {
    "id": 27,
    "title": "The in operator",
    "difficulty": "Beginner",
    "concepts": [
      "__contains__()",
      "Container Protocols"
    ],
    "description": "`x in obj` calls obj.__contains__(x). Try flipping the comparison to see it change.",
    "code": "class Inventory:\n    def __init__(self, items):\n        self.items = items\n\n    def __contains__(self, name):\n        return name.lower() in [i.lower() for i in self.items]\n\ninv = Inventory([\"Sword\", \"Shield\"])\nprint(\"sword\" in inv)\nprint(\"SHIELD\" in inv)\nprint(\"potion\" in inv)\nprint(\"potion\" not in inv)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "True\nFalse\nFalse\nTrue",
      "True\nTrue\nTrue\nFalse",
      "True\nTrue\nFalse\nTrue",
      "False\nFalse\nFalse\nTrue"
    ],
    "answer": 2,
    "explanation": "__contains__ lower-cases both sides, so the search is case-insensitive and the first two are True. `not in` is derived automatically from __contains__ — you never write __not_contains__."
  },
  {
    "id": 28,
    "title": "The async protocols",
    "difficulty": "Advanced",
    "concepts": [
      "__aenter__ / __aexit__",
      "__aiter__ / __anext__",
      "__await__()",
      "Async Protocols"
    ],
    "description": "async with and async for have their own dunder pairs. The coroutine is driven by hand here, so no event loop is needed.",
    "code": "class Conn:\n    async def __aenter__(self):\n        print(\"open\")\n        return self\n\n    async def __aexit__(self, *exc):\n        print(\"close\")\n        return False\n\n    def __aiter__(self):\n        self.n = 0\n        return self\n\n    async def __anext__(self):\n        self.n += 1\n        if self.n > 2:\n            raise StopAsyncIteration\n        return self.n\n\nasync def main():\n    async with Conn() as c:\n        async for row in c:\n            print(\"row\", row)\n\n# Drive the coroutine to completion without an event loop.\ntry:\n    main().send(None)\nexcept StopIteration:\n    print(\"done\")",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "open\nclose\nrow 1\nrow 2\ndone",
      "RuntimeError: no running event loop",
      "open\nrow 1\nrow 2\ndone\nclose",
      "open\nrow 1\nrow 2\nclose\ndone"
    ],
    "answer": 3,
    "explanation": "async with calls __aenter__/__aexit__ and async for calls __aiter__/__anext__ — the same protocols as their synchronous cousins, awaited. Because nothing here ever actually suspends, one .send(None) runs the whole coroutine and StopIteration signals that it finished."
  },
  {
    "id": 29,
    "title": "__getitem__ and square brackets",
    "difficulty": "Beginner",
    "concepts": [
      "__getitem__()",
      "Indexing"
    ],
    "description": "obj[k] becomes obj.__getitem__(k). The key does not have to be an integer.",
    "code": "class Config:\n    def __init__(self, data):\n        self.data = data\n\n    def __getitem__(self, key):\n        return self.data.get(key, \"<unset>\")\n\nc = Config({\"host\": \"localhost\", \"port\": 8080})\nprint(c[\"host\"])\nprint(c[\"port\"])\nprint(c[\"debug\"])",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "localhost\n8080\n<unset>",
      "localhost\n8080\nKeyError",
      "host\nport\ndebug",
      "localhost\n8080\nNone"
    ],
    "answer": 0,
    "explanation": "Each bracket lookup calls __getitem__ with the key. Because the method uses dict.get with a default, a missing key returns <unset> instead of raising KeyError — the class decides its own missing-key policy."
  },
  {
    "id": 30,
    "title": "Deleting attributes, and __dir__",
    "difficulty": "Advanced",
    "concepts": [
      "__delattr__()",
      "__dir__()",
      "__del__()",
      "Attribute Access"
    ],
    "description": "The three lifecycle hooks people forget: removing an attribute, customising dir(), and object teardown.",
    "code": "class Tracked:\n    def __init__(self):\n        self.a = 1\n        self.b = 2\n\n    def __delattr__(self, name):\n        print(f\"deleting {name}\")\n        object.__delattr__(self, name)\n\n    def __dir__(self):\n        return [\"a\", \"b\", \"custom\"]\n\n    def __del__(self):\n        print(\"object finalised\")\n\nt = Tracked()\nprint(dir(t))\ndel t.a\nprint(sorted(t.__dict__))\ndel t",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "['a', 'b']\ndeleting a\n['b']\nobject finalised",
      "['a', 'b', 'custom']\ndeleting a\n['b']\nobject finalised",
      "['a', 'b', 'custom']\n['b']\nobject finalised",
      "['a', 'b', 'custom']\ndeleting a\n['a', 'b']\nobject finalised"
    ],
    "answer": 1,
    "explanation": "dir() returns whatever __dir__ gives (sorted), so 'custom' appears even though no such attribute exists. del t.a routes through __delattr__, which must delegate to object.__delattr__ to avoid recursing. del t drops the last reference, so __del__ runs immediately under CPython's refcounting."
  },
  {
    "id": 31,
    "title": "__setitem__ writes through brackets",
    "difficulty": "Intermediate",
    "concepts": [
      "__setitem__()",
      "Item assignment"
    ],
    "description": "obj[k] = v becomes obj.__setitem__(k, v). This one normalises every key.",
    "code": "class Headers:\n    def __init__(self):\n        self.data = {}\n\n    def __setitem__(self, key, value):\n        self.data[key.lower()] = value\n\n    def __getitem__(self, key):\n        return self.data[key.lower()]\n\nh = Headers()\nh[\"Content-Type\"] = \"text/html\"\nh[\"ACCEPT\"] = \"*/*\"\nprint(h[\"content-type\"])\nprint(h[\"Accept\"])\nprint(sorted(h.data))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "text/html\n*/*\n['Accept', 'Content-Type']",
      "KeyError: 'content-type'",
      "text/html\n*/*\n['accept', 'content-type']",
      "text/html\n*/*\n['ACCEPT', 'Content-Type']"
    ],
    "answer": 2,
    "explanation": "Both __setitem__ and __getitem__ lower-case the key, so the stored dictionary only ever holds lower-case names and lookups match regardless of how they were written. That is precisely how real HTTP header containers behave."
  },
  {
    "id": 32,
    "title": "del obj[key]",
    "difficulty": "Intermediate",
    "concepts": [
      "__delitem__()",
      "Container Protocols"
    ],
    "description": "The third bracket operation. Try deleting a key twice and see what Python does.",
    "code": "class Store:\n    def __init__(self, data):\n        self.data = dict(data)\n\n    def __delitem__(self, key):\n        print(f\"removing {key}\")\n        del self.data[key]\n\n    def __len__(self):\n        return len(self.data)\n\ns = Store({\"a\": 1, \"b\": 2, \"c\": 3})\ndel s[\"b\"]\nprint(len(s))\nprint(sorted(s.data))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "2\n['a', 'c']",
      "removing b\n3\n['a', 'b', 'c']",
      "removing b\n2\n['a', 'b', 'c']",
      "removing b\n2\n['a', 'c']"
    ],
    "answer": 3,
    "explanation": "del s[\"b\"] routes to __delitem__, which prints and then removes the key from the backing dict. len() then reports 2 through __len__, and the remaining keys are a and c."
  },
  {
    "id": 33,
    "title": "__missing__ on a dict subclass",
    "difficulty": "Advanced",
    "concepts": [
      "__missing__()",
      "dict subclassing"
    ],
    "description": "__missing__ is called only by dict.__getitem__, and only when the key is absent.",
    "code": "class Counter(dict):\n    def __missing__(self, key):\n        return 0\n\nc = Counter()\nc[\"a\"] = 5\nprint(c[\"a\"])\nprint(c[\"zzz\"])\nprint(len(c))\nprint(c.get(\"zzz\", \"default\"))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "5\n0\n1\ndefault",
      "5\n0\n2\n0",
      "5\n0\n1\n0",
      "5\nKeyError\n1\ndefault"
    ],
    "answer": 0,
    "explanation": "c[\"zzz\"] misses, so __missing__ returns 0 — but it does NOT store the key, so len stays 1. And .get() never consults __missing__ at all; it has its own default, which is why the last line prints 'default'."
  },
  {
    "id": 34,
    "title": "Defining __eq__ breaks hashing",
    "difficulty": "Advanced",
    "concepts": [
      "__hash__()",
      "__eq__ and __hash__ together",
      "Sets"
    ],
    "description": "This class defines __eq__ and nothing else. Run it and read the exception.",
    "code": "class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __eq__(self, other):\n        return (self.x, self.y) == (other.x, other.y)\n\np = Point(1, 2)\nprint(p == Point(1, 2))\n\ntry:\n    {p}\nexcept TypeError as e:\n    print(\"TypeError:\", e)",
    "question": "True or false: defining __eq__ without __hash__ makes instances of the class unhashable.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "explanation": "Python sets __hash__ to None when you define __eq__ without one. It has to: two objects that compare equal must hash equal, and Python cannot guess your new rule — so it removes hashing rather than let you corrupt a dict or set."
  },
  {
    "id": 35,
    "title": "__hash__ and __eq__ together",
    "difficulty": "Advanced",
    "concepts": [
      "__hash__()",
      "__eq__()",
      "Sets",
      "Deduplication"
    ],
    "description": "Now both are defined and consistent. Watch the set collapse duplicates.",
    "code": "class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __eq__(self, other):\n        return (self.x, self.y) == (other.x, other.y)\n\n    def __hash__(self):\n        return hash((self.x, self.y))\n\n    def __repr__(self):\n        return f\"P({self.x},{self.y})\"\n\npts = {Point(1, 2), Point(1, 2), Point(3, 4)}\nprint(len(pts))\nprint(sorted(pts, key=lambda p: (p.x, p.y)))\nprint(Point(1, 2) in pts)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "2\n[P(1,2), P(3,4)]\nFalse",
      "3\n[P(1,2), P(3,4)]\nTrue",
      "2\n[P(1,2), P(3,4)]\nTrue",
      "3\n[P(1,2), P(1,2), P(3,4)]\nTrue"
    ],
    "answer": 2,
    "explanation": "Equal objects hash to the same bucket, so the set stores only one Point(1,2) and len is 2. Membership then works for a freshly built equal object, because the set compares by hash and then by ==."
  },
  {
    "id": 36,
    "title": "__iter__ makes a for loop work",
    "difficulty": "Beginner",
    "concepts": [
      "__iter__()",
      "Iteration"
    ],
    "description": "for x in obj calls iter(obj) once, then next() repeatedly. Try removing __iter__.",
    "code": "class Squares:\n    def __init__(self, n):\n        self.n = n\n\n    def __iter__(self):\n        for i in range(1, self.n + 1):\n            yield i * i\n\ns = Squares(4)\nfor value in s:\n    print(value, end=\" \")\nprint()\nprint(list(s))\nprint(sum(s))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "1 2 3 4 \n[1, 2, 3, 4]\n10",
      "1 4 9 16 \n[]\n0",
      "1 4 9 16 \n[1, 4, 9, 16]\n16",
      "1 4 9 16 \n[1, 4, 9, 16]\n30"
    ],
    "answer": 3,
    "explanation": "__iter__ is a generator function, so every call to it produces a FRESH generator — which is why the for loop, list() and sum() each get a full run. Had it returned one shared iterator, only the first would have seen any values."
  },
  {
    "id": 37,
    "title": "__next__ and StopIteration",
    "difficulty": "Advanced",
    "concepts": [
      "__next__()",
      "__iter__()",
      "StopIteration"
    ],
    "description": "A hand-written iterator. Run it, then call next() a fourth time to see what happens.",
    "code": "class Countdown:\n    def __init__(self, start):\n        self.current = start\n\n    def __iter__(self):\n        return self\n\n    def __next__(self):\n        if self.current <= 0:\n            raise StopIteration\n        self.current -= 1\n        return self.current + 1\n\nc = Countdown(3)\nprint(next(c), next(c), next(c))\n\ntry:\n    next(c)\nexcept StopIteration:\n    print(\"exhausted\")\n\nprint(list(Countdown(3)))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "3 2 1\nexhausted\n[3, 2, 1]",
      "3 2 1\nexhausted\n[]",
      "3 2 1\n[3, 2, 1]",
      "2 1 0\nexhausted\n[2, 1, 0]"
    ],
    "answer": 0,
    "explanation": "Raising StopIteration is how an iterator says 'done' — it is the normal end of iteration, not an error. The final list() gets a brand-new Countdown, so it starts again from 3."
  },
  {
    "id": 38,
    "title": "The old iteration protocol",
    "difficulty": "Advanced",
    "concepts": [
      "__iter__ vs __getitem__",
      "Iteration",
      "Legacy protocol"
    ],
    "description": "No __iter__ anywhere — only __getitem__. Predict whether the for loop runs.",
    "code": "class Letters:\n    def __init__(self, text):\n        self.text = text\n\n    def __getitem__(self, i):\n        return self.text[i]\n\nl = Letters(\"abc\")\nfor ch in l:\n    print(ch, end=\"-\")\nprint()\nprint(list(l))\nprint(\"b\" in l)",
    "question": "True or false: a class with only __getitem__ (and no __iter__) can still be used in a for loop.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "explanation": "If __iter__ is missing, Python falls back to the legacy protocol: it calls __getitem__ with 0, 1, 2 … until IndexError. The underlying string raises that on its own, which is what quietly ends the loop."
  },
  {
    "id": 39,
    "title": "__reversed__ and the reversed() builtin",
    "difficulty": "Intermediate",
    "concepts": [
      "__reversed__()",
      "Iteration"
    ],
    "description": "reversed(obj) looks for __reversed__ first. Try deleting it and see the fallback.",
    "code": "class Deck:\n    def __init__(self, cards):\n        self.cards = list(cards)\n\n    def __len__(self):\n        return len(self.cards)\n\n    def __getitem__(self, i):\n        return self.cards[i]\n\n    def __reversed__(self):\n        print(\"custom reversed\")\n        return iter(self.cards[::-1])\n\nd = Deck([\"A\", \"B\", \"C\"])\nprint(list(reversed(d)))\nprint(list(d))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "custom reversed\n['A', 'B', 'C']\n['A', 'B', 'C']",
      "custom reversed\n['C', 'B', 'A']\n['C', 'B', 'A']",
      "custom reversed\n['C', 'B', 'A']\n['A', 'B', 'C']",
      "['C', 'B', 'A']\n['A', 'B', 'C']"
    ],
    "answer": 2,
    "explanation": "reversed() calls __reversed__ when it exists — hence the printed message. Without it, reversed() would still work here by falling back to __len__ plus __getitem__, but it would walk the indices backwards itself."
  },
  {
    "id": 40,
    "title": "__call__ makes an object callable",
    "difficulty": "Intermediate",
    "concepts": [
      "__call__()",
      "Callables"
    ],
    "description": "obj(...) becomes obj.__call__(...). The object keeps state between calls.",
    "code": "class Multiplier:\n    def __init__(self, factor):\n        self.factor = factor\n        self.calls = 0\n\n    def __call__(self, value):\n        self.calls += 1\n        return value * self.factor\n\ntriple = Multiplier(3)\nprint(triple(5))\nprint(triple(10))\nprint(triple.calls)\nprint(callable(triple))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "15\n30\n2\nFalse",
      "15\n30\n0\nTrue",
      "TypeError: 'Multiplier' object is not callable",
      "15\n30\n2\nTrue"
    ],
    "answer": 3,
    "explanation": "Defining __call__ makes the instance itself callable, so triple(5) runs the method. Unlike a plain function it also carries state — self.calls survives between calls — and callable() returns True precisely because __call__ exists."
  },
  {
    "id": 41,
    "title": "with: the order of __enter__ and __exit__",
    "difficulty": "Intermediate",
    "concepts": [
      "__enter__()",
      "__exit__()",
      "Context managers"
    ],
    "description": "Every step announces itself. Predict the exact order of the four lines.",
    "code": "class Session:\n    def __enter__(self):\n        print(\"open\")\n        return self\n\n    def query(self):\n        print(\"query\")\n\n    def __exit__(self, exc_type, exc, tb):\n        print(\"close\")\n        return False\n\nprint(\"before\")\nwith Session() as s:\n    s.query()\nprint(\"after\")",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "before\nopen\nquery\nclose\nafter",
      "before\nquery\nopen\nclose\nafter",
      "before\nopen\nquery\nafter\nclose",
      "open\nbefore\nquery\nclose\nafter"
    ],
    "answer": 0,
    "explanation": "with calls __enter__ on the way in and binds its return value to s; the body then runs; and __exit__ runs on the way out — guaranteed, whether the block finished normally or raised."
  },
  {
    "id": 42,
    "title": "__exit__ can swallow the exception",
    "difficulty": "Advanced",
    "concepts": [
      "__exit__()",
      "Context managers",
      "Exception handling"
    ],
    "description": "This __exit__ returns True. Run it and see whether the program survives the ZeroDivisionError.",
    "code": "class Suppress:\n    def __enter__(self):\n        return self\n\n    def __exit__(self, exc_type, exc, tb):\n        if exc_type is not None:\n            print(f\"swallowed {exc_type.__name__}\")\n        return True\n\nwith Suppress():\n    print(\"working\")\n    1 / 0\n    print(\"never reached\")\n\nprint(\"still alive\")",
    "question": "True or false: returning True from __exit__ stops the exception from propagating.",
    "type": "truefalse",
    "codeOptions": false,
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "explanation": "A truthy return from __exit__ tells Python the exception has been handled, so it is discarded and execution continues after the with block. Returning False (or None, the default) lets it propagate — which is what you almost always want."
  },
  {
    "id": 43,
    "title": "@contextmanager from a generator",
    "difficulty": "Advanced",
    "concepts": [
      "@contextmanager",
      "Context managers",
      "Generators"
    ],
    "description": "One yield splits the function into __enter__ and __exit__. The finally block is the cleanup.",
    "code": "from contextlib import contextmanager\n\n@contextmanager\ndef tag(name):\n    print(f\"<{name}>\")\n    try:\n        yield name.upper()\n    finally:\n        print(f\"</{name}>\")\n\nwith tag(\"div\") as t:\n    print(\"  inside\", t)\n\nprint(\"done\")",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "<div>\n</div>\n  inside DIV\ndone",
      "<div>\n  inside DIV\ndone\n</div>",
      "<div>\n  inside DIV\n</div>\ndone",
      "<div>\n  inside div\n</div>\ndone"
    ],
    "answer": 2,
    "explanation": "Everything before yield is the __enter__ half, the yielded value is bound to t, and everything after yield is the __exit__ half. The try/finally is what guarantees the closing tag prints even if the body raises."
  },
  {
    "id": 44,
    "title": "__getattr__ only fires for missing attributes",
    "difficulty": "Advanced",
    "concepts": [
      "__getattr__()",
      "Attribute Access"
    ],
    "description": "One attribute exists, one does not. Watch which lookup reaches __getattr__.",
    "code": "class Ghost:\n    def __init__(self):\n        self.real = \"I exist\"\n\n    def __getattr__(self, name):\n        print(f\"__getattr__({name!r})\")\n        return f\"<invented {name}>\"\n\ng = Ghost()\nprint(g.real)\nprint(g.missing)\nprint(g.other)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "__getattr__('real')\nI exist\n__getattr__('missing')\n<invented missing>\n__getattr__('other')\n<invented other>",
      "I exist\n<invented missing>\n<invented other>",
      "I exist\nAttributeError: 'Ghost' object has no attribute 'missing'",
      "I exist\n__getattr__('missing')\n<invented missing>\n__getattr__('other')\n<invented other>"
    ],
    "answer": 3,
    "explanation": "__getattr__ is the last resort — it runs only after normal lookup has already failed. g.real is found in the instance __dict__, so __getattr__ is never consulted for it."
  },
  {
    "id": 45,
    "title": "__getattribute__ intercepts everything",
    "difficulty": "Advanced",
    "concepts": [
      "__getattribute__()",
      "__getattr__ vs __getattribute__"
    ],
    "description": "The heavier hook. Compare how many times it fires against the previous question.",
    "code": "class Loud:\n    def __init__(self):\n        self.value = 42\n\n    def __getattribute__(self, name):\n        print(f\"looking up {name!r}\")\n        return object.__getattribute__(self, name)\n\nl = Loud()\nprint(l.value)",
    "question": "Which statement correctly describes the difference between __getattribute__ and __getattr__?",
    "type": "mcq",
    "codeOptions": false,
    "options": [
      "__getattribute__ runs for every attribute access; __getattr__ runs only when normal lookup fails.",
      "__getattribute__ runs only for methods, __getattr__ only for data attributes.",
      "They are aliases for the same hook; only the spelling differs.",
      "__getattr__ runs for every attribute access; __getattribute__ runs only when normal lookup fails."
    ],
    "answer": 0,
    "explanation": "__getattribute__ is called unconditionally, before anything else — which is why it must delegate to object.__getattribute__ rather than touching self.name, or it would call itself forever. __getattr__ is the gentler fallback that only runs after a genuine miss."
  },
  {
    "id": 46,
    "title": "The __setattr__ recursion trap",
    "difficulty": "Advanced",
    "concepts": [
      "__setattr__()",
      "Attribute assignment",
      "Recursion"
    ],
    "description": "This version works. The obvious version — self.name = value — would not.",
    "code": "class Audited:\n    def __init__(self, name):\n        self.log = []\n        self.name = name\n\n    def __setattr__(self, key, value):\n        if key != \"log\":\n            self.log.append(f\"set {key}={value!r}\")\n        object.__setattr__(self, key, value)\n\na = Audited(\"first\")\na.name = \"second\"\na.size = 10\nprint(a.name, a.size)\nprint(a.log)",
    "question": "Inside __setattr__, why must the last line be object.__setattr__(self, key, value) rather than self.key = value?",
    "type": "mcq",
    "codeOptions": false,
    "options": [
      "Because __setattr__ is not allowed to modify the object it was called on.",
      "Because self.key = value would call __setattr__ again, recursing until Python raises RecursionError.",
      "Because self.key = value would create a class attribute instead of an instance attribute.",
      "Because object.__setattr__ is faster; self.key = value would work identically."
    ],
    "answer": 1,
    "explanation": "Every attribute assignment on the instance goes through __setattr__ — including one written inside __setattr__ itself. Delegating to object.__setattr__ performs the real store without re-entering your hook."
  },
  {
    "id": 47,
    "title": "A descriptor validates on assignment",
    "difficulty": "Advanced",
    "concepts": [
      "Descriptors",
      "__set__()",
      "__get__()"
    ],
    "description": "A class attribute with __get__/__set__ intercepts access to every instance's field.",
    "code": "class Positive:\n    def __set_name__(self, owner, name):\n        self.slot = \"_\" + name\n\n    def __get__(self, obj, owner=None):\n        if obj is None:\n            return self\n        return getattr(obj, self.slot)\n\n    def __set__(self, obj, value):\n        if value <= 0:\n            raise ValueError(\"must be positive\")\n        setattr(obj, self.slot, value)\n\nclass Order:\n    quantity = Positive()\n\n    def __init__(self, quantity):\n        self.quantity = quantity\n\no = Order(5)\nprint(o.quantity)\no.quantity = 12\nprint(o.quantity)\n\ntry:\n    o.quantity = -1\nexcept ValueError as e:\n    print(\"ValueError:\", e)",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "5\n12\n-1",
      "ValueError: must be positive",
      "5\n12\nValueError: must be positive",
      "5\n5\nValueError: must be positive"
    ],
    "answer": 2,
    "explanation": "Because Positive defines __set__, it is a data descriptor and takes priority over the instance dictionary. Every read and write of o.quantity — including the one inside __init__ — passes through it, so the validation cannot be bypassed."
  },
  {
    "id": 48,
    "title": "Duck typing",
    "difficulty": "Intermediate",
    "concepts": [
      "Duck Typing",
      "Protocols",
      "Typing & Design"
    ],
    "description": "Three unrelated classes, no shared base, no inheritance. The function does not care.",
    "code": "class Duck:\n    def speak(self):\n        return \"Quack\"\n\nclass Robot:\n    def speak(self):\n        return \"Beep\"\n\nclass Cat:\n    def speak(self):\n        return \"Meow\"\n\ndef chorus(things):\n    return \" \".join(t.speak() for t in things)\n\nprint(chorus([Duck(), Robot(), Cat()]))\nprint(isinstance(Robot(), Duck))",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Quack Quack Quack\nFalse",
      "TypeError: Robot is not a Duck",
      "Quack Beep Meow\nTrue",
      "Quack Beep Meow\nFalse"
    ],
    "answer": 3,
    "explanation": "chorus() never checks types — it only requires that each object HAS a speak() method. That is duck typing: if it quacks like a duck, it is close enough. The classes share no base at all, so isinstance is False."
  },
  {
    "id": 49,
    "title": "Polymorphism through a shared method",
    "difficulty": "Intermediate",
    "concepts": [
      "Polymorphism",
      "Inheritance",
      "Method overriding"
    ],
    "description": "One loop, one method name, three different behaviours.",
    "code": "class Shape:\n    def area(self):\n        return 0\n\n    def describe(self):\n        return f\"{type(self).__name__} area={self.area()}\"\n\nclass Square(Shape):\n    def __init__(self, side):\n        self.side = side\n\n    def area(self):\n        return self.side ** 2\n\nclass Rect(Shape):\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n\n    def area(self):\n        return self.w * self.h\n\nfor s in [Shape(), Square(3), Rect(2, 5)]:\n    print(s.describe())",
    "question": "What does this program print?",
    "type": "mcq",
    "codeOptions": true,
    "options": [
      "Shape area=0\nSquare area=9\nRect area=10",
      "Shape area=0\nSquare area=0\nRect area=0",
      "Square area=9\nRect area=10",
      "Shape area=0\nShape area=9\nShape area=10"
    ],
    "answer": 0,
    "explanation": "describe() is defined once on Shape but calls self.area(), and self is whichever subclass is actually there — so each object supplies its own area. type(self).__name__ likewise reports the real class, not Shape."
  },
  {
    "id": 50,
    "title": "The data model, in one program",
    "difficulty": "Advanced",
    "concepts": [
      "Python Data Model",
      "Protocols",
      "Dunder methods"
    ],
    "description": "One class implements four protocols at once, and Python's own syntax picks them all up.",
    "code": "class Playlist:\n    def __init__(self, songs):\n        self.songs = list(songs)\n\n    def __len__(self):\n        return len(self.songs)\n\n    def __getitem__(self, i):\n        return self.songs[i]\n\n    def __contains__(self, song):\n        return song in self.songs\n\n    def __repr__(self):\n        return f\"Playlist({self.songs!r})\"\n\np = Playlist([\"a\", \"b\", \"c\"])\nprint(len(p), p[1], \"c\" in p)\nprint([s.upper() for s in p])\nprint(bool(Playlist([])), bool(p))",
    "question": "Which statement best explains why len(p), p[1], `in`, the for loop and bool() all work here?",
    "type": "mcq",
    "codeOptions": false,
    "options": [
      "Because Playlist inherits from list, which already provides all of them.",
      "Because Playlist implements the dunder methods those syntaxes are defined to call — and bool() falls back to __len__, while iteration falls back to __getitem__.",
      "Because Python inspects the class at runtime and generates the missing methods automatically.",
      "Because self.songs is a list, and Python forwards any unknown operation to the first attribute."
    ],
    "answer": 1,
    "explanation": "This is the whole point of the data model: Python's syntax is defined in terms of dunder methods, so any class that implements them behaves like a built-in. Playlist inherits from object alone — and gets iteration free from __getitem__ and truthiness free from __len__."
  }
];

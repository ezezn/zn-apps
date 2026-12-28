# Zhell — user manual

Zhell is a local PWA that works as an **engine and runner for data-defined apps**. You design a collection (document types, attributes, lists and permissions) and Zhell runs it over data stored on your device.

## Concepts

- **Collection / project**: each app you define. It has an editable display name and a **project identifier** (`projectName`) in slug form (for example `task-tracker`), generated from the display name with no accents or spaces. The identifier isolates the collection and is validated on create and save.
- **Document type**: the shape of your documents. Every document always includes the mandatory attributes **id**, **name**, **created at**, **updated at** and **creator**, plus any custom attributes you add. Each attribute has one of these types: **single line text**, **multi line text**, **single option**, **multi option**, **date**, **currency**, **number**, **email**, **url**, **phone**, **color** and **document picker**. Each type carries default behavior/validation/visualization settings (loaded from a JSON configuration) that can be overridden per attribute: for example single line text accepts required and pattern validation, multi line text can enable rich text, options can be entered inline or come from a configured list, date supports display/format options, currency stores amount + currency code and shows two decimals, phone validates phone format, color is stored as a hex string (`#RRGGBB`) and can be edited with a color picker or hex field, and document picker restricts choices to selected document types and/or a configured list.
- **List**: a saved query over one document type, with filters (field, operator and value) and sort order. Every type always has a **built-in list** showing all its documents; it does not support filters and takes its name from the document type (for example, a **Notes** type generates the **All Notes** list).
- **Permissions**: collection visibility and editing, plus granular **read, create, edit and delete** permissions over documents for other users. Each permission applies to *everyone* (public), *specific users* (by user id) or *creator only*. The creator always keeps every permission.
- **Users and roles**: the initial user is an **administrator** (`admin`). Administrators create, edit and delete users and also create collections. A **creator** (`creator`) can create collections and use them subject to each collection's permissions. A **user** (`user`) can only use collections whose permissions allow it and cannot edit collection definitions. The active user is selected from the user widget menu.

## Pages

### 1. Home (launcher)

The first screen, with **no app navigation bar**. It shows cards for the collections the current user can see, with their name, description and creator.

- **New collection**: creates a collection with a display name, optional description and initial document type, then opens the editor directly. The built-in list is generated automatically from the initial type, so no list is chosen in the dialog.
- **Open app**: enters the executor (disabled when the user has no permission to read data).
- **Edit**: available when the user can edit the collection.
- The **user widget** (avatar and user name, top right on desktop and in the master aside on mobile) opens a menu to **change user** and, for administrators, to open the **Users** page. The user id is used to evaluate permissions and is stored as the creator of new documents; the display name is informational only.
- **New collection** is only available to administrators and creators.

### 2. Collection editor (master–slave)

Opened from Home or right after creating a collection. The left **master** pane groups sections: general data, document types, lists and permissions. The **slave** pane shows the form for the selected section.

- **Collection selector**: the collection title in the master header is clickable, takes the available horizontal width of the header and opens a menu to switch to another visible collection (no Home entry: the selector itself handles moving between collections).
- **Run**: at the bottom of the master pane with a play icon, opens the executor for the collection; it is disabled while there are unsaved changes.
- **User widget**: shown on the right of the content header on desktop and in the master aside on mobile, with the same user menu as Home.

- **General data**: display name, project identifier (a hint warns when it is normalized), description and metadata.
- **Document types**: name and description; fixed predefined attributes plus custom attributes. When adding an attribute you choose its type from a list with one button per available type. Each attribute is shown as a card that expands to edit its general options: label, key (the attribute name in the document JSON), type (can be changed), required flag, default value (a control adapted to the type: color picker for `color`, switch for booleans, select for options, amount and currency for `currency`…) and options when the type uses them (value and label per option). The card also shows the type-specific options in three groups: behavior, validation and visualization (for example maximum length and pattern on text, option source and control, date format, currency decimals and symbols, numeric minimum and maximum, email, URL, phone and hex validation, or document types allowed in the document picker).
- **Lists**: name, document type and query filters. The built-in list cannot be renamed, filtered or deleted; its name updates when the document type name changes. Each filter combines a field, an operator (`Equals`, `Not equals`, `Contains`, `Greater than`, `Greater or equal`, `Less than`, `Less or equal`, `Is empty`, `Is not empty`) and a value when needed. The sort field and direction are also configured here.
- **Permissions**: scope of collection visibility and editing, and data rules for read, create, edit and delete. In the restricted scope, type a user id and press Enter to add it to the list.
- **Save changes**: explicit save. The specification is validated (names, project identifier, type and list names, attribute keys and options) before writing to the collection's structure database and updating the shared catalog. If you change the project identifier, Zhell migrates the structure and existing documents to the new isolated folder. An unsaved-changes badge is shown.

### 3. App runner (executor)

Consumes the saved collection specification and acts as the app for the current user.

- Side navigation with document types and their lists (default list first). The collection title in the master header is clickable and opens a collection selector menu (no Home entry) instead of a separate Home link; if the user can edit the collection, the editor link is shown at the bottom.
- **User widget**: shown on the right of the content header on desktop and in the master aside on mobile.
- The document table shows name and custom attributes, with pagination and column sorting. Active list filters appear as chips above the table.
- **New document** and **Edit/View detail** only appear when the user's permissions allow it. The detail view shows predefined and custom attributes read-only and offers edit or delete according to permissions.
- Loading, missing collection, access denied and collection without document types states show clear messages and a button back to Home.

### 4. Users (administrator)

A standalone page, isolated from the rest of the app, reached from **Create and manage users** in the user widget menu. Only administrators can access it; anyone else is sent back to Home.

- Lists existing users with their role selector and a remove button (the last administrator cannot be removed or demoted).
- Creates new users with an identifier, display name and role (`Administrator`, `Creator` or `User`), showing what each role allows.
- **Back to Home** returns to the launcher.

## Storage

Everything is stored locally in the browser with IndexedDB (Dexie):

- A **shared catalog** with the collection registry (display name, creator, permissions and references to its isolated folder).
- For each collection, a logical folder `zhell/<projectName>/` with two separate databases: **structure** (specification) and **data** (real documents).

A loaded collection runs offline once the PWA is cached. Installation and updates use the standard PWA prompts.

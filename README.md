# Campus Complaint and Maintenance Management System

Student project for Software Project Management (CSE-494). Students report problems with
campus facilities; the administrator updates their status and views a summary.

**Technology:** React, Express, Node.js and the MySQL database of XAMPP.
This is not an official website of COMSATS University Islamabad.

## What you need

- [XAMPP](https://www.apachefriends.org)
- [Node.js](https://nodejs.org) 18 or newer (the LTS version is fine)
- Internet for the first start only, to download the server packages

## First start (Windows)

1. **Unzip** the project. Do not run it from inside the zip.
2. Open the **XAMPP Control Panel** and start **Apache** and **MySQL**.
3. Open <http://localhost/phpmyadmin>, choose **Import**, select
   `database/campus_complaints.sql` and press **Import** (or **Go**).
4. Double-click **`start.bat`**. The first start takes a minute.
5. Open <http://localhost:5000>.

Next time: start MySQL in XAMPP and double-click `start.bat`.

On any system you can also type this in the `server` folder:

```
npm install
npm start
```

## Sample accounts

| Role          | Login ID                                       | Password      |
| ------------- | ---------------------------------------------- | ------------- |
| Administrator | `admin`                                        | `Admin@123`   |
| Student       | `FA23-BSE-901`, `FA23-BCS-902`, `SP24-BBA-903` | `Student@123` |

The people and complaints are invented. New students can register on the website.
Change the administrator password before any real use.

## Demonstration in five minutes

1. Log in as `FA23-BSE-901` and submit a complaint. Note its number.
2. Try to submit an empty form to show the error messages.
3. Log out, log in as `admin`, search for the number and open the complaint.
4. Choose **Rejected** without a remark: it is refused. Then choose **In Progress** with a remark.
5. Open **Summary** and download the CSV file.
6. Log in as the student again. The new status and the remark are visible.
7. Show the four tables in phpMyAdmin.

## Tests

With MySQL running, type `npm test` in the `server` folder. The 18 tests use their own
database (`campus_complaints_test`) and remove it at the end.

## Folders

```
database/campus_complaints.sql   tables and sample data
server/src/routes/auth.js        module 1: accounts and access
server/src/routes/complaints.js  module 2: submission and tracking
server/src/routes/admin.js       module 3: administration and summary
server/src/rules.js              rules for forms and status changes
server/tests/                    automated tests
server/public/                   finished pages (made by "npm run build")
client/src/                      React source code of the pages
```

## Changing the pages

Edit the files in `client/src`, then type this in the `client` folder:

```
npm install
npm run build
```

While you work, `npm run dev` shows changes immediately on <http://localhost:5173>.
The server must be running too.

## If something does not work

| Message or problem                 | Solution                                                                          |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| "The database is not running"      | Start MySQL in the XAMPP Control Panel                                            |
| "The database ... was not found"   | Import the SQL file (step 3), or type `npm run setup-db` in `server`              |
| MySQL in XAMPP uses another port   | Copy `server/.env.example` to `server/.env` and change `DB_PORT`                  |
| MySQL has a root password          | Write it in `server/.env` as `DB_PASSWORD`                                        |
| "Port 5000 is already in use"      | Set another `PORT` in `server/.env`                                               |
| `npm` is not recognised            | Install Node.js and open a new window                                             |
| Start again with the sample data   | `npm run setup-db -- --reset` in `server` (this deletes all complaints)           |

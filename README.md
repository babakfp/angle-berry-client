# Angle Berry Client

This project consists of two repositories:

- [Angle Berry Client](https://github.com/babakfp/angle-berry-client) (Current)
- [Angle Berry Server](https://github.com/babakfp/angle-berry-server)

## Technology

### Client

- [TypeScript](https://typescriptlang.org)
- [Svelte](https://svelte.dev) & [SvelteKit](https://kit.svelte.dev)
- [TailwindCSS](https://tailwindcss.com)

### Database

- [PocketBase](https://pocketbase.io)

## Hosting

- [Angle Berry Client](https://github.com/babakfp/angle-berry-client) is hosted on [Vercel](https://vercel.com).
- [Angle Berry Server](https://github.com/babakfp/angle-berry-server) is hosted on [Render](https://render.com).

## Development

- Install [Git](https://www.git-scm.com/downloads)
- Install [VitePlus](https://viteplus.dev)
- Install [vsCode](https://code.visualstudio.com/download) - Optional.

### Clone the repositories

```bash
git clone --depth 1 https://github.com/babakfp/angle-berry-client.git
git clone --depth 1 https://github.com/babakfp/angle-berry-server.git
```

### Setup

Open the projects in two separate vsCode instances, and:

1. In the `angle-berry-server` directory, open a terminal and run the following command to start the server: `./pocketbase serve`.
2. Once the server is running, copy the domain address displayed in the terminal. For example, it might be `http://127.0.0.1:8090`.
3. In the `angle-berry-client` directory, duplicate the [`.env.example`](./.env.example) file located in the root of your project and rename the duplicate file to `.env`.
4. Update the value for `PUBLIC_PB_URL` in the [`.env`](./.env) file with the copied domain address.
5. Run `vp i` and `vpr dev`.
6. Done 🎉.

#### `angle-berry-client` auth credentials

There are two users that you can switch between by the user menu:

- User
    - Username: `user`
    - Password: `useruser`
- Admin
    - Username: `admin`
    - Password: `adminadmin`

#### `angle-berry-server` admin credentials

Use this to log in to the PocketBase dashboard:

- Email: `admin@example.com`
- Password: `admin@example.com`

### Commands

- `dev`: This runs the project in development mode.
- `build`: This builds the project. You don't need to run this.
- `preview`: This previews the built project.
- `fmt`: This makes the code look pretty.
- `pb-types`: This generates PocketBase TS types. Use this to update the types when the PocketBase schema changes.

## Todo

- **Issue**: When sending a new message in the chat and immediately attempting to edit it, the message content is not automatically written in the input box. This issue seems to be related to the "bind" keyword. However, it is important to note that this functionality works fine for old messages.

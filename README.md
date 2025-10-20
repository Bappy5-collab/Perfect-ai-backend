

<div align="center">
    <img src="./git-assets/perfectAI-logo.png">
</div>
<br />
<div align="center"><u><strong>Admin/Seller API Server</strong></u> is a Node.js server built with Express.js, providing a set of REST API endpoints.</div>

## Features
- 🔩 **API endpoints for admin & seller Dashboards**
- 🔰 Middlewares (Auth, S3 upload)
- 🔥 **Local Schema Management** (No external API dependencies)
- 📝 **Logging with Morgan**
- 👥 **Default Admin Users** (Configurable local defaults)


## Installation
1. **Clone the repository**:
    ```bash
     git clone git@bitbucket.org:gr-tech_admin/perfectai-admin-seller-api.git

     cd perfectai-admin-seller-api
    ```
    <br />
2. **Install dependencies**:
    ```bash
    yarn install
    ```
    <br />
3. **Environment Setup**:
   
    This Project uses [Doppler](https://www.doppler.com/) for managing environment variables. Please set it up by following [Docs](https://docs.doppler.com/docs/install-cli)

## Configuration

### Default Admin Users
The application creates default admin users on startup. You can configure these users by editing `config/default-admins.js`:

```javascript
const defaultAdmins = [
    {
        email: 'admin@perfectai.com',
        password: 'admin123', // This should be hashed in production
        name: 'Super Admin',
        role: 'super_admin'
    },
    // Add more default admins as needed
];
```

## Usage

Start the server:

    ```bash
    yarn dev
    ```

## Code Formatting

This project uses [Prettier](https://prettier.io/) for code formatting. To ensure consistent formatting, please set Prettier as your default formatter in VS Code:

1. **Install Prettier extension for VSCode**:

-   Go to the Extensions view by clicking the square icon in the sidebar or pressing `Ctrl+Shift+X`
-   Search for _"Prettier - Code formatter"_ and install it.

2. **Set Prettier as the default formatter**:

-   Open the command palette by pressing `Ctrl+Shift+P`
-   Type _"Preferences: Open Settings (JSON)"_ and select it.
-   Add the following lines to your settings:

```json
{
	"editor.defaultFormatter": "esbenp.prettier-vscode",
	"[javascript]": {
		"editor.defaultFormatter": "esbenp.prettier-vscode"
	}
}
```

## Contributing

1. **Clone the repository**:

-   Open SourceTree.
-   Click on "Clone/New" and paste the URL of the repository.
-   Choose the destination path and click "Clone".

2. **Create a new branch on Bitbucket**:

-   Go to the repository on Bitbucket.
-   Click on the "Branches" tab.
-   Click "Create branch".
-   Enter a name for your new branch (e.g., `feature/your-feature`) and click "_Create branch_".

3. **Fetch and checkout the new branch in SourceTree**:

-   In SourceTree, click on the _"Fetch"_ button to get the latest changes from the remote repository.
-   Find the name of the branch in _"REMOTES"_ and double-click on it

4. **Make your changes**: Make the necessary changes in your code editor

5. **Commit your changes**:

-   In SourceTree, stage your changes by selecting the files you modified.
-   Write a meaningful commit message and click "Commit". Ensure that _`Push changes immediately to origin/<branch_name>`_ is ticked ✅

6. **Create a pull request**:

-   Go to the repository on Bitbucket.
-   Click the "Pull requests" tab, then click the "Create pull request" button.
-   Select your branch from the repository and follow the instructions to create a pull request.

## License

This project is licensed under Proprietary.

## Acknowledgements

#### Special thanks to the GR-Tech team for their support and contributions. ♥

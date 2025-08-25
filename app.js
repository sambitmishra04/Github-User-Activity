#!/usr/bin/env node 
// a shebang: works in gitbash as of now

const args = process.argv.slice(2)

if(args.length === 0) {
    console.log("Usage: github-activity <username>")
    process.exit(1);
}

const username = args[0]
const url = `https://api.github.com/users/${username}/events`;

(async function getActivity() {
    try {
        const response = await fetch(url, {
            headers : {
                "User-Agent": "node.js",
            },
        })
        // console.log(response)
        // console.log(response.type)

        if(!response.ok) {
            if(response.status === 404) {
                console.log(`User "${username}" not found on GitHub`)
            }
            else {
                console.log(`Error; ${response.status} ${response.statusText}`)
            }
            return
        }

        const events = await response.json()

        if(events.length === 0) {
            console.log(`No recent public activity found for ${username}`)
        }

        for(const event of events.slice(0,10)) {
            const repoName = event.repo.name

            if (event.type === 'PushEvent') {
                const commitCount = event.payload.commits.length
                console.log(`Pushed ${commitCount} commits to ${repoName}`)
            }
            else if (event.type === "CreateEvent") {
                const refType = event.payload.ref_type
                const ref = event.payload.ref || ""
                console.log(`Created a new ${refType} ${ref} in ${repoName}`)
            }
            else if (event.type === "WatchEvent") {
                console.log(`Starred ${repoName}`)
            }
            else if (event.type === "ForkEvent") {
                console.log(`Forked ${repoName} to ${event.payload.forkee.full_name}`)
            }
            else if(event.type === "IssuesEvent") {
                console.log(`${event.payload.action} an isssue in ${repoName}`)
            }
            else {
                console.log(`${event.type} in ${repoName}`)
            }
        }
        // console.log("Fetched", events.length, "events for", username)
        // console.log(events[0])
    } catch (err) {
        console.log("Failed to fetch activity:", err.message)
    }
}
) ()
// getActivity()

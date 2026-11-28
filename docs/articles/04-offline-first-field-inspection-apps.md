# Building inspection apps that work with no network

*By Farhad Navayazdan — Senior Software Engineer, Muscat, Oman*

An inspector stands next to a piece of equipment at an industrial site. There is no signal. The app shows a spinner. The inspector puts the phone away, takes a notebook, and the digital system has lost that inspection.

I designed and developed [Sipan](https://farh.ad/work/sipan), a web and mobile application for equipment inspection, lifecycle management, ticketing and reports for a national oil company. It has a Kotlin Android app and a Django and PostgreSQL backend. Offline use was a requirement, not an extra. Here is what that requirement does to the design.

## Offline is the normal case

Most apps treat "no network" as an error. A field app must treat it as the normal state, and the network as a pleasant surprise. That one change of view leads to all the rest:

- The app reads from a local database on the phone, always. The screen never waits for the server.
- Every action is saved locally first, then sent when a connection appears.
- The user can always see what is waiting to be sent.

If the inspector has to think about the network, the design has failed.

## What must be on the phone before the inspector leaves

An inspection needs more than an empty form. Before the inspector leaves the office, the app must already hold the equipment list, the history of each item, the checklists, and the open tickets. Choosing what to sync is a balance: too little and the inspector is stuck in the field, too much and the first sync takes an hour. Scoping the data by the user's role and assigned area solves most of it.

## Guided inspections

A free-text form produces free-text data, which nobody can report on. Sipan uses guided inspections: the app leads the inspector through the steps for that type of equipment, and each step has a defined kind of answer. The gain is double. A new inspector makes fewer mistakes, and the office gets data it can compare across items and across years.

## Tickets with photos and other media

When something is wrong, a sentence is often not enough. A ticket in Sipan can carry photos and other media. Offline, this needs care:

- Media files are large. They go into a queue of their own and upload when the link is good enough, without blocking the small text records.
- An upload that stops halfway must continue, not start again.
- The ticket must be usable on the phone before its photos have reached the server.

## Sync: the hard part

Two people can change the same record while both are offline. There is no magic answer, only clear rules that the users understand. Simple rules are better than clever ones: for most fields the latest change wins, and for the few fields where that would be dangerous, the system keeps both and asks a person. Above all, every change needs an author and a time, so a supervisor can see what happened.

## The system around the app

The mobile app is one part of a larger system:

- **Equipment lifecycle tracking:** usage history and maintenance of each item.
- **User management with role-based access control,** so each person sees and changes only what the role allows.
- **Dashboards and reports that users can customize,** because each team asks different questions of the same data.
- **An Android SIP client** for calls.

The planned next features were Risk-Based Inspection (RBI) and Preventive Maintenance Optimization (PMO). Both depend on exactly the structured history that guided inspections create. That is the long-term reason to collect clean data in the field.

## Advice for a team that starts a field app

1. Test in aeroplane mode from the first week.
2. Decide the sync rules with the users, in plain words, before you write the code.
3. Show the sync state at all times.
4. Treat media as its own problem.
5. Structure the data at the point of entry. You cannot repair it later.

I build web and mobile systems for industrial companies in Oman and remotely. More on the [software development page](https://farh.ad/services/software-development-oman), or write to hi@farhad.work.

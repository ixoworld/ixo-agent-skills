# Blocked actions

What a flow run's Access view shows, and where each state leads. Labels can change and are translated, so go by meaning and prefer what you can see in the page text.

| The page shows | It means | Say | Next step |
|---|---|---|---|
| Needs approval, with Approve flow | The flow is waiting for its owner's approval, and the person is the owner | The flow is waiting for your approval | Approve flow, after they have read what the flow does |
| Needs approval, no button | The same, and the person is not the owner | The flow is waiting for its owner's approval | The owner approves it. Name them if you can, and offer a draft |
| Needs access, with Grant access | The person assigned cannot do this action yet, and the person asking is the owner | You can give this access | Grant access |
| Needs access, with Manage access | The same. The controls are with the action itself | You can give this access | Manage access |
| Needs access, with the owner named | Only the flow owner can give it | Name the owner and say what to ask for | Message owner if it is shown, or your draft |
| Needs access, "The flow owner can grant this access" | Only the owner can give it, and the page does not say who that is | You cannot tell who the owner is from here | Ask whoever shared the flow |
| Couldn't check access | No clear answer. See below | Access could not be checked | Retry |
| Access ready | The page found nothing missing | Access is not what is stopping this | Hand over to `action-help` |
| "Permissions for this closed run are read-only" | The run is closed | Nothing can be granted for this run now | Nobody, for this run. The owner, if there is a next one |

## Points that are easy to get wrong

- **Whose access.** "Access for ..." names the person assigned to the action. Use that name. Say "you" only when it is the person asking.
- **Approval and access are different.** Approval covers the whole flow and is given once by the owner. Access lets one person do one action. When both are missing, approval comes first, and access may still be needed after it.
- **Couldn't check access has two causes.** Usually the connection or the lookup failed. Portal also shows it when the flow manager refused a request in this flow, and then Retry may not clear it. If Retry has not helped, say so and suggest the flow owner looks at the notices on the flow. Do not say access is missing.
- **The owner is whoever created the flow's room.** A person who can edit the flow, runs it, or is assigned to an action is not the owner for that reason.
- **Two things make access work.** The person needs the grant and must be able to write in the flow's room. Grant access does both. A person who was given access and still sees Needs access may be missing the second; the owner can press it again.
- **Permission expired and Permission revoked** may appear on the action itself. Both need the flow owner. Keep the two words apart.
- **Assigned to someone else** is not a missing permission. Say who it is assigned to, if the page shows it. The flow owner can change that.

## Topic actions

The Topic panel shows a reason in its own words when an action cannot be requested, or says that a flow must be connected first. Use that reason. A missing flow connection is setup, not a missing permission: explain what connecting it would let the Topic do, as far as you can read it, and leave it to the person. Topic questions usually arrive with "leave any approval to me", so explain only.

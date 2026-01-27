# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - heading "Sign in to your account" [level=2] [ref=e7]
    - paragraph [ref=e8]:
      - text: Or
      - link "register a new company" [ref=e9] [cursor=pointer]:
        - /url: /register
  - generic [ref=e10]:
    - generic [ref=e12]:
      - img [ref=e14]
      - paragraph [ref=e17]: Invalid email or password
    - generic [ref=e18]:
      - generic [ref=e19]:
        - generic [ref=e20]: Email address
        - textbox "Email address" [ref=e21]: jdoe@example.com
      - generic [ref=e22]:
        - generic [ref=e23]: Password
        - textbox "Password" [ref=e24]: password
    - generic [ref=e25]:
      - generic [ref=e26]:
        - checkbox "Remember me" [ref=e27]
        - generic [ref=e28]: Remember me
      - link "Forgot your password?" [ref=e30] [cursor=pointer]:
        - /url: "#"
    - button "Sign in" [ref=e32] [cursor=pointer]:
      - img [ref=e34]
      - generic [ref=e36]: Sign in
```
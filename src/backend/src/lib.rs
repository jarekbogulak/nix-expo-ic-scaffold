mod greeting;

#[ic_cdk::query]
fn greet(name: String) -> String {
    greeting::make_greeting(&name)
}

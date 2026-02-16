package work.arsnotria.taskflow.request;

import com.fasterxml.jackson.annotation.JsonProperty;

import work.arsnotria.taskflow.NodeBase;
import work.arsnotria.taskflow.NodeIO;
import work.arsnotria.taskflow.RootNode;

public class NodeDeleteRequest extends BaseRequest {
	
	@JsonProperty("id")
	protected int targetNodeId;
	
	@Override
	public Object response() {
		RootNode root = NodeIO.readNode();
		NodeBase targetNode = root.stream().peek(t->System.out.println(t.getNodeId())).filter(t -> t.getNodeId() == targetNodeId).findFirst().orElseThrow();
		targetNode.getParent().getChilds().remove(targetNode);
		NodeIO.writeNode(root);
		return root;
	}

}
